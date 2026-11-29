import { GoogleGenAI } from '@google/genai';
import { AI_MODELS, DEFAULT_LOCATION } from '../../shared/constants';

/**
 * Default Gemini Flash model used across CleanBreath for low-latency structured output and streaming.
 */
export const GEMINI_FLASH_MODEL = AI_MODELS.DEFAULT_GEMINI_MODEL;

/**
 * Optional Vertex AI overrides for server-side Gemini client construction.
 */
export interface GeminiClientOptions {
  useVertexAi?: boolean;
  project?: string;
  location?: string;
}

let cachedClient: GoogleGenAI | null = null;
let cachedModeKey = '';

const DEFAULT_HTTP_OPTIONS = {
  headers: {
    'User-Agent': AI_MODELS.GENAI_USER_AGENT,
  },
};

function createVertexClient(options: GeminiClientOptions): GoogleGenAI | null {
  const project = (options.project ?? process.env.GOOGLE_CLOUD_PROJECT ?? '').trim();
  if (!project) return null;
  const location = (
    options.location ??
    process.env.GOOGLE_CLOUD_LOCATION ??
    DEFAULT_LOCATION.GCP_LOCATION
  ).trim();

  const modeKey = `vertex:${project}:${location}`;
  if (cachedClient && cachedModeKey === modeKey) {
    return cachedClient;
  }

  cachedModeKey = modeKey;
  cachedClient = new GoogleGenAI({
    vertexai: true,
    project,
    location,
    httpOptions: DEFAULT_HTTP_OPTIONS,
  });
  return cachedClient;
}

/**
 * Returns a server-only singleton GoogleGenAI client configured with the required telemetry header.
 * Supports Vertex AI (`GOOGLE_GENAI_USE_VERTEXAI=true`) via Workload Identity or Gemini API key auth.
 */
export function getGeminiClient(
  apiKey: string | undefined,
  options: GeminiClientOptions = {},
): GoogleGenAI | null {
  const useVertex =
    options.useVertexAi ?? process.env.GOOGLE_GENAI_USE_VERTEXAI?.trim().toLowerCase() === 'true';

  if (useVertex) {
    return createVertexClient(options);
  }

  const trimmed = (apiKey ?? '').trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY') {
    return null;
  }

  const modeKey = `apikey:${trimmed}`;
  if (cachedClient && cachedModeKey === modeKey) {
    return cachedClient;
  }

  cachedModeKey = modeKey;
  cachedClient = new GoogleGenAI({
    apiKey: trimmed,
    httpOptions: DEFAULT_HTTP_OPTIONS,
  });

  return cachedClient;
}
