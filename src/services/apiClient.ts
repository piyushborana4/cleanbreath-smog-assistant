import { z } from 'zod';
import { API_ROUTES } from '../shared/constants';
import {
  AirQualitySnapshotSchema,
  type AirQualitySnapshot,
  type AqiQuery,
} from '../shared/schemas/aqi.schema';
import {
  ChatStreamEventSchema,
  type ChatRequest,
  type ChatStreamEvent,
} from '../shared/schemas/chat.schema';
import {
  CommunityChecklistSchema,
  type CommunityChecklist,
  type CommunityChecklistRequest,
} from '../shared/schemas/community.schema';
import {
  PersonalizedDailyPlanSchema,
  type PersonalizedDailyPlan,
  type PlanRequest,
} from '../shared/schemas/plan.schema';
import { getAppCheckToken } from './firebase';
import { emitMapsQuotaExceeded } from './quotaEvents';

const ErrorBodySchema = z.object({ error: z.string().optional() });

async function buildApiHeaders(includeJsonContentType: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const appCheckToken = await getAppCheckToken();
  if (appCheckToken) {
    headers['X-Firebase-AppCheck'] = appCheckToken;
  }
  return headers;
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const parsed = ErrorBodySchema.safeParse(await res.json());
    return (parsed.success ? parsed.data.error : undefined) ?? `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

async function requestJson<T>(
  url: string,
  schema: z.ZodType<T>,
  options: { method?: 'GET' | 'POST'; body?: unknown; signal?: AbortSignal | undefined },
): Promise<T> {
  const isPost = options.method === 'POST';
  const headers = await buildApiHeaders(isPost);
  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    ...(options.signal === undefined ? {} : { signal: options.signal }),
  });

  if (!res.ok) {
    if (res.status === 429 && url.startsWith(`/api${API_ROUTES.AQI}`)) {
      emitMapsQuotaExceeded();
    }
    throw new Error(await parseErrorMessage(res));
  }

  return schema.parse(await res.json());
}

/**
 * Fetches live AQI + forecast from /api/aqi and triggers the quota notice event if Maps quota is hit.
 */
export async function fetchLiveAqi(
  params: AqiQuery,
  signal?: AbortSignal,
): Promise<AirQualitySnapshot> {
  const qs = new URLSearchParams();
  if (params.city) qs.set('city', params.city);
  if (params.locality) qs.set('locality', params.locality);
  if (params.lat !== undefined && params.lng !== undefined) {
    qs.set('lat', String(params.lat));
    qs.set('lng', String(params.lng));
  }
  qs.set('lang', params.lang);

  const snapshot = await requestJson(
    `/api${API_ROUTES.AQI}?${qs.toString()}`,
    AirQualitySnapshotSchema,
    { signal },
  );
  if (snapshot.mapsQuotaExceeded) {
    emitMapsQuotaExceeded();
  }
  return snapshot;
}

/**
 * Requests a personalized daily plan from POST /api/plan.
 */
export async function fetchDailyPlan(
  payload: PlanRequest,
  signal?: AbortSignal,
): Promise<PersonalizedDailyPlan> {
  return requestJson(`/api${API_ROUTES.PLAN}`, PersonalizedDailyPlanSchema, {
    method: 'POST',
    body: payload,
    signal,
  });
}

/**
 * Generates a shareable community checklist from POST /api/community/checklist.
 */
export async function fetchCommunityChecklist(
  payload: CommunityChecklistRequest,
  signal?: AbortSignal,
): Promise<CommunityChecklist> {
  return requestJson(`/api${API_ROUTES.COMMUNITY_CHECKLIST}`, CommunityChecklistSchema, {
    method: 'POST',
    body: payload,
    signal,
  });
}

function handleSseBlock(block: string, onChunk: (text: string) => void): void {
  const dataLine = block
    .split('\n')
    .find((line) => line.startsWith('data: '))
    ?.slice(6);
  if (!dataLine) return;

  const evt: ChatStreamEvent = ChatStreamEventSchema.parse(JSON.parse(dataLine));
  if (evt.type === 'chunk') {
    onChunk(evt.text);
  } else if (evt.type === 'error') {
    throw new Error(evt.message);
  }
}

/**
 * Streams grounded assistant responses over SSE from POST /api/chat.
 */
export async function streamAssistantChat(
  payload: ChatRequest,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const headers = await buildApiHeaders(true);
  const res = await fetch(`/api${API_ROUTES.CHAT}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    ...(signal === undefined ? {} : { signal }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('Streaming response unavailable in this browser.');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  for (let step = await reader.read(); !step.done; step = await reader.read()) {
    buffer += decoder.decode(step.value, { stream: true });
    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';

    for (const block of lines) {
      handleSseBlock(block, onChunk);
    }
  }
}
