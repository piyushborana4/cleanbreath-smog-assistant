import { ThinkingLevel, type GoogleGenAI } from '@google/genai';
import { LIMITS, TEXT_LIMITS, TIMEOUTS_MS } from '../../shared/constants';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { ChatMessage } from '../../shared/schemas/chat.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { buildGroundedChatContents } from '../prompts/chatPrompt';
import { buildChatSystemInstruction } from '../prompts/systemInstructions';
import { checkAndIncrementAiBudget } from '../utils/aiBudget';
import { hasPromptInjectionSignals, sanitizePlainText } from '../utils/sanitize';
import { GEMINI_FLASH_MODEL, getGeminiClient, type GeminiClientOptions } from './geminiClient';

/**
 * Dependency overrides for testing `streamGroundedChat`.
 */
export interface ChatServiceDeps {
  geminiApiKey?: string;
  aiClient?: GoogleGenAI | null;
  signal?: AbortSignal;
  timeoutMs?: number;
  geminiOptions?: GeminiClientOptions;
}

const MAX_CLIENT_MODEL_TURNS = LIMITS.MAX_CLIENT_MODEL_TURNS;

function buildLocalizedRefusal(language: HouseholdProfile['language']): string {
  return language === 'hi'
    ? 'मैं केवल वायु गुणवत्ता, स्मॉग सुरक्षा, इनडोर हवा और कम उत्सर्जन वाली आदतों में मदद कर सकता हूँ। कृपया अपने इलाके की हवा या परिवार की सुरक्षा से जुड़ा सवाल पूछें।'
    : 'I can only help with air quality, winter smog protection, indoor air hacks, and low-emission household choices. Ask a question about your local AQI or household plan.';
}

function buildOfflineGuidance(profile: HouseholdProfile, aqi: AirQualitySnapshot): string {
  return profile.language === 'hi'
    ? `लाइव AI अभी ऑफलाइन है, लेकिन ${profile.location.locality} (AQI ${aqi.aqi}) के लिए मुख्य सलाह: व्यस्त समय में खिड़कियाँ बंद रखें, बाहर N95 मास्क पहनें और खाना बनाते समय एग्जॉस्ट चलाएं।`
    : `Live AI streaming is currently offline. For ${profile.location.locality} at AQI ${aqi.aqi} (${aqi.category}): keep windows sealed during peak traffic, wear a fitted N95 outdoors (approx. 80–95% particle filtration, high confidence), and run kitchen exhaust while cooking. Consult a doctor for severe symptoms.`;
}

/**
 * Retains all user turns and up to the last 4 client-supplied model turns in chronological order
 * so the assistant preserves conversational context without unbounded prompt bloat.
 */
export function retainBoundedChatHistory(messages: ChatMessage[]): ChatMessage[] {
  const modelIndices: number[] = [];
  for (let i = 0; i < messages.length; i += 1) {
    if (messages[i]?.role === 'model') {
      modelIndices.push(i);
    }
  }
  const keptModelSet = new Set(modelIndices.slice(-MAX_CLIENT_MODEL_TURNS));
  return messages.filter((m, idx) => m.role === 'user' || keptModelSet.has(idx));
}

async function pipeGeminiStream(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string,
  timeoutMs: number,
  parentSignal: AbortSignal | undefined,
  onChunk: (text: string) => void,
): Promise<void> {
  const timeoutController = new AbortController();
  const onParentAbort = () => { timeoutController.abort(); };
  parentSignal?.addEventListener('abort', onParentAbort, { once: true });

  const timer = setTimeout(() => {
    timeoutController.abort();
  }, timeoutMs);

  try {
    const stream = await ai.models.generateContentStream({
      model: GEMINI_FLASH_MODEL,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: timeoutController.signal,
      },
    });

    for await (const chunk of stream) {
      if (timeoutController.signal.aborted) break;
      const safe = chunk.text?.replaceAll(/<[^>]*>/g, '');
      if (safe && safe.length > 0) onChunk(safe);
    }

    if (timeoutController.signal.aborted && !parentSignal?.aborted) {
      throw new Error(`Chat stream timed out after ${timeoutMs}ms`);
    }
  } finally {
    clearTimeout(timer);
    parentSignal?.removeEventListener('abort', onParentAbort);
  }
}

/**
 * Streams a grounded air-quality chat answer chunk by chunk.
 * Retains up to the last 4 client model turns for context, checks user turns for injection,
 * enforces AbortSignal cancellation + overall timeout, and degrades gracefully offline.
 */
export async function streamGroundedChat(
  profile: HouseholdProfile,
  aqi: AirQualitySnapshot,
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  deps: ChatServiceDeps = {},
): Promise<void> {
  const sanitizedMessages = retainBoundedChatHistory(messages);
  const userMessages = sanitizedMessages.filter((m) => m.role === 'user');
  if (userMessages.length === 0 || deps.signal?.aborted) {
    return;
  }

  if (userMessages.some((m) => hasPromptInjectionSignals(m.text))) {
    onChunk(buildLocalizedRefusal(profile.language));
    return;
  }

  const ai =
    deps.aiClient === undefined
      ? getGeminiClient(deps.geminiApiKey, deps.geminiOptions)
      : deps.aiClient;

  if (!ai || !checkAndIncrementAiBudget()) {
    onChunk(buildOfflineGuidance(profile, aqi));
    return;
  }

  await pipeGeminiStream(
    ai,
    buildGroundedChatContents(profile, aqi, sanitizedMessages),
    buildChatSystemInstruction(profile.language),
    deps.timeoutMs ?? TIMEOUTS_MS.CHAT_STREAM,
    deps.signal,
    onChunk,
  );
}

const UNSAFE_ERROR_RE =
  /resource_exhausted|quota|rate.?limit|api.?key|object\.|\/app\/|src\/|\.tsx?:\d+|\bat\s+\S+|\b(?:type|reference|syntax)?error:/i;

/**
 * Formats an error safely for SSE error events without leaking stack traces, paths, quota strings, or keys.
 */
export function formatSafeChatError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  const cleaned = sanitizePlainText(raw, TEXT_LIMITS.ERROR_DETAIL);
  if (!cleaned || UNSAFE_ERROR_RE.test(cleaned)) {
    return 'Unable to stream response right now.';
  }
  return cleaned;
}
