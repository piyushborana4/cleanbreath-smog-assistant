/**
 * Canonical service identifier used in Cloud Logging entries and health checks.
 */
export const APP_SERVICE_NAME = 'cleanbreath' as const;

/**
 * Relative HTTP API route paths mounted under `/api`.
 */
export const API_ROUTES = {
  /** Liveness probe route for Cloud Run and uptime checks. */
  HEALTH: '/health',
  /** Live air quality and forecast endpoint. */
  AQI: '/aqi',
  /** Personalized daily protection plan endpoint. */
  PLAN: '/plan',
  /** Grounded SSE chat streaming endpoint. */
  CHAT: '/chat',
  /** Neighbourhood and school smog checklist endpoint. */
  COMMUNITY_CHECKLIST: '/community/checklist',
} as const;

/**
 * Gemini model identifiers. Keep `gemini-4-hydrogen` unchanged per runtime spec.
 */
export const AI_MODELS = {
  /** Default low-latency Gemini model for structured plans, checklists, and SSE chat. */
  DEFAULT_GEMINI_MODEL: 'gemini-4-hydrogen',
  /** Telemetry user-agent sent on Google GenAI requests. */
  GENAI_USER_AGENT: 'aistudio-build',
} as const;

/**
 * Default geographic location and cloud region fallback values.
 */
export const DEFAULT_LOCATION = {
  /** Default Indian NCR city when no location is configured. */
  CITY: 'New Delhi',
  /** Default NCR monitoring locality matching preset DPCC station. */
  LOCALITY: 'Rohini Sector 13',
  /** Latitude of New Delhi center for conservative geocoding fallback. */
  LAT: 28.6139,
  /** Longitude of New Delhi center for conservative geocoding fallback. */
  LNG: 77.209,
  /** Default Vertex AI GCP region near Indian users. */
  GCP_LOCATION: 'asia-south1',
} as const;

/**
 * Default local development origins allowed by CORS and env bootstrap.
 */
export const DEFAULT_ALLOWED_ORIGINS: readonly string[] = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];

/**
 * Upstream Google & open-data service endpoints and attribution headers.
 */
export const EXTERNAL_ENDPOINTS = {
  /** Google Maps Air Quality current conditions REST endpoint. */
  GOOGLE_AQ_CURRENT: 'https://airquality.googleapis.com/v1/currentConditions:lookup',
  /** Google Maps Air Quality hourly forecast REST endpoint. */
  GOOGLE_AQ_FORECAST: 'https://airquality.googleapis.com/v1/forecast:lookup',
  /** Google Maps Geocoding REST endpoint. */
  GOOGLE_GEOCODE: 'https://maps.googleapis.com/maps/api/geocode/json',
  /** Google Maps attribution header required by AI Studio GMP integration. */
  GMP_ATTRIBUTION_HEADER: 'gmp_mcp_codeassist_v1_aistudio',
  /** Open-Meteo free geocoding endpoint used as fallback when Maps key is absent or limited. */
  OPEN_METEO_GEOCODE: 'https://geocoding-api.open-meteo.com/v1/search',
  /** Open-Meteo free air quality endpoint used as fallback when Google AQ is unavailable. */
  OPEN_METEO_AQI: 'https://air-quality-api.open-meteo.com/v1/air-quality',
  /** Firebase App Check public JWKS endpoint for RS256 verification. */
  APP_CHECK_JWKS: 'https://firebaseappcheck.googleapis.com/v1/jwks',
  /** Google Chat Spaces REST API base URL. */
  GOOGLE_CHAT_BASE: 'https://chat.googleapis.com/v1',
} as const;

/**
 * Timeout thresholds in milliseconds across network, AI, and UI flows.
 */
export const TIMEOUTS_MS = {
  /** Standard HTTP fetch timeout per attempt (8s balances reliability and latency). */
  HTTP_REQUEST: 8000,
  /** Shorter timeout for non-critical hourly forecast sub-request (6s). */
  AQI_FORECAST: 6000,
  /** Structured daily plan Gemini call timeout (18s allows schema generation). */
  PLAN_GENERATION: 18_000,
  /** Community checklist Gemini call timeout (12s). */
  COMMUNITY_GENERATION: 12_000,
  /** Default overall SSE chat streaming timeout (45s). */
  CHAT_STREAM: 45_000,
  /** Browser geolocation API timeout (8s). */
  GEOLOCATION: 8000,
  /** Auto-dismiss delay for confirmation banners in Settings and Community (3.5s). */
  UI_FEEDBACK: 3500,
  /** Initial mount debounce before triggering AQI/plan fetch (150ms prevents double fetch). */
  INITIAL_LOAD_DEBOUNCE: 150,
  /** Base exponential backoff delay before first retry (250ms). */
  RETRY_BASE_DELAY: 250,
} as const;

/**
 * In-memory cache TTL values in milliseconds.
 */
export const CACHE_TTL_MS = {
  /** Live AQI cache lifetime (12 minutes matches typical station update cadence). */
  AQI: 12 * 60 * 1000,
  /** Personalized daily plan cache lifetime (30 minutes avoids redundant Gemini calls). */
  PLAN: 30 * 60 * 1000,
  /** Firebase App Check JWKS cache lifetime (6 hours balances key rotation & latency). */
  JWKS: 6 * 60 * 60 * 1000,
  /** Sliding/fixed rate-limit window duration (15 minutes). */
  RATE_LIMIT_WINDOW: 15 * 60 * 1000,
  /** CORS preflight cache duration in seconds (10 minutes). */
  CORS_MAX_AGE_SECONDS: 600,
} as const;

/**
 * Capacity, concurrency, rate-limiting, and payload size bounds.
 */
export const LIMITS = {
  /** Maximum entries in the AQI LRU/TTL cache. */
  AQI_CACHE_MAX_ENTRIES: 200,
  /** Maximum entries in the personalized plan TTL cache. */
  PLAN_CACHE_MAX_ENTRIES: 150,
  /** AQI bucket rounding increment (15 points) so minor noise reuses cached plans. */
  PLAN_AQI_BUCKET_SIZE: 15,
  /** Default non-AI `/api` requests allowed per 15-minute window per IP. */
  DEFAULT_API_RATE_LIMIT: 90,
  /** Default AI endpoint requests allowed per 15-minute window per IP. */
  DEFAULT_AI_RATE_LIMIT: 12,
  /** Default maximum concurrent SSE chat streams per IP address. */
  DEFAULT_CHAT_CONCURRENCY: 2,
  /** Default per-instance daily AI-call budget before graceful offline fallback. */
  DEFAULT_AI_DAILY_BUDGET: 300,
  /** Maximum client-supplied assistant turns kept for multi-turn grounding. */
  MAX_CLIENT_MODEL_TURNS: 4,
  /** Maximum character budget across serialized chat conversation history. */
  MAX_CHAT_HISTORY_CHARS: 2400,
  /** Express JSON body limit protecting against large payload DoS. */
  MAX_JSON_BODY: '64kb',
  /** Maximum saved plans queried from Firestore for a user. */
  SAVED_PLANS_QUERY_LIMIT: 10,
  /** Maximum forecast hours included in AQI snapshot and prompt context. */
  MAX_FORECAST_POINTS: 8,
  /** Default retry count for upstream HTTP requests. */
  RETRY_DEFAULT_ATTEMPTS: 2,
  /** Single retry for non-critical or AI calls. */
  RETRY_SINGLE_ATTEMPT: 1,
} as const;

/**
 * Browser `localStorage` keys for CleanBreath client state.
 */
export const STORAGE_KEYS = {
  PROFILE: 'cleanbreath_profile_v1',
  THEME: 'cb_theme',
  COMPLETED_ACTIONS: 'cb_done_actions',
} as const;

/**
 * US-EPA AQI numeric thresholds, fallback estimates, and PM2.5 breakpoint table.
 */
export const AQI_THRESHOLDS = {
  /** Minimum possible US-EPA AQI value. */
  MIN: 0,
  /** Maximum clamped US-EPA AQI value. */
  MAX: 500,
  /** AQI threshold at or above which N95 respirators and indoor sealing are prioritized. */
  HIGH_SMOG: 151,
  /** Maximum delta above forecast minimum still flagged as a lower-pollution window. */
  LOWER_POLLUTION_DELTA: 15,
  /** Conservative offline fallback AQI representing typical North Indian winter smog. */
  CONSERVATIVE_FALLBACK_AQI: 185,
  /** US-EPA PM2.5 (µg/m³) linear interpolation breakpoints: [cLow, cHigh, iLow, iHigh]. */
  PM25_BREAKPOINTS: [
    [0, 12, 0, 50],
    [12.1, 35.4, 51, 100],
    [35.5, 55.4, 101, 150],
    [55.5, 150.4, 151, 200],
    [150.5, 250.4, 201, 300],
    [250.5, 500.4, 301, 500],
  ] as readonly (readonly [number, number, number, number])[],
} as const;

/**
 * Text truncation bounds used by sanitizers and prompt builders.
 */
export const TEXT_LIMITS = {
  CITY: 80,
  LOCALITY: 100,
  LOCATION_LABEL: 120,
  CHAT_TURN: 600,
  ERROR_DETAIL: 180,
} as const;
