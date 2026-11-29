import { Router, type Request, type Response } from 'express';
import { API_ROUTES, LIMITS } from '../../shared/constants';
import type { AirQualitySnapshot, AqiQuery } from '../../shared/schemas/aqi.schema';
import { ChatRequestSchema, type ChatRequest } from '../../shared/schemas/chat.schema';
import { createAiRateLimiter } from '../middleware/security';
import { getValidatedBody, validateBody } from '../middleware/validate';
import {
  formatSafeChatError,
  retainBoundedChatHistory,
  streamGroundedChat,
} from '../services/chatService';
import type { GeminiClientOptions } from '../services/geminiClient';
import { AppError, sendErrorResponse } from '../utils/errors';
import { resolveServerAqiForProfile } from './aqiContext';

/**
 * Dependency overrides for POST /api/chat SSE route handler.
 */
export interface ChatRouterDeps {
  geminiApiKey?: string;
  googleMapsApiKey?: string;
  aiRateLimitMax?: number;
  streamTimeoutMs?: number;
  maxConcurrentPerIp?: number;
  geminiOptions?: GeminiClientOptions;
  streamChat?: (
    req: ChatRequest & { aqi: AirQualitySnapshot },
    onChunk: (text: string) => void,
    signal?: AbortSignal,
  ) => Promise<void>;
  fetchAirQuality?: (query: AqiQuery) => Promise<AirQualitySnapshot>;
}

type StreamerFn = NonNullable<ChatRouterDeps['streamChat']>;

function releaseIpSlot(activeMap: Map<string, number>, clientIp: string): void {
  const remaining = (activeMap.get(clientIp) ?? 1) - 1;
  if (remaining <= 0) {
    activeMap.delete(clientIp);
  } else {
    activeMap.set(clientIp, remaining);
  }
}

async function handleChatSseSession(
  res: Response,
  body: ChatRequest,
  deps: ChatRouterDeps,
  streamer: StreamerFn,
): Promise<void> {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const controller = new AbortController();
  let closed = false;
  const isDisconnected = () => closed || controller.signal.aborted;
  res.on('close', () => {
    if (res.writableEnded) {
      return;
    }

    closed = true;
    controller.abort();
  });

  try {
    const serverAqi = await resolveServerAqiForProfile(
      body.profile,
      deps.fetchAirQuality,
      deps.googleMapsApiKey,
    );
    const serverRequest: ChatRequest & { aqi: AirQualitySnapshot } = {
      ...body,
      aqi: serverAqi,
      messages: retainBoundedChatHistory(body.messages),
    };

    await streamer(
      serverRequest,
      (chunkText) => {
        if (!isDisconnected()) {
          res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunkText })}\n\n`);
        }
      },
      controller.signal,
    );

    if (!isDisconnected()) {
      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    }
  } catch (err) {
    if (!isDisconnected()) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: formatSafeChatError(err) })}\n\n`);
      res.end();
    }
  }
}

async function handleChatPost(
  req: Request,
  res: Response,
  deps: ChatRouterDeps,
  streamer: StreamerFn,
  activeStreamsByIp: Map<string, number>,
  maxConcurrent: number,
): Promise<void> {
  const clientIp = req.ip ?? 'unknown';
  const activeCount = activeStreamsByIp.get(clientIp) ?? 0;
  if (activeCount >= maxConcurrent) {
    sendErrorResponse(
      res,
      new AppError(
        'RATE_LIMITED',
        429,
        'Too many active chat streams from this client. Please wait for the current reply.',
      ),
    );
    return;
  }
  activeStreamsByIp.set(clientIp, activeCount + 1);

  try {
    await handleChatSseSession(res, getValidatedBody<ChatRequest>(res, req), deps, streamer);
  } finally {
    releaseIpSlot(activeStreamsByIp, clientIp);
  }
}

/**
 * Creates POST /api/chat route streaming grounded assistant replies over Server-Sent Events (SSE).
 * Re-fetches server AQI, enforces per-IP concurrency and strict AI rate limiting, cancels upstream
 * Gemini generation on client disconnect or timeout, and retains bounded model turns.
 */
export function createChatRouter(deps: ChatRouterDeps = {}): Router {
  const router = Router();
  const activeStreamsByIp = new Map<string, number>();
  const maxConcurrent = deps.maxConcurrentPerIp ?? LIMITS.DEFAULT_CHAT_CONCURRENCY;

  const streamer: StreamerFn =
    deps.streamChat ??
    ((body, onChunk, signal) =>
      streamGroundedChat(body.profile, body.aqi, body.messages, onChunk, {
        ...(deps.geminiApiKey === undefined ? {} : { geminiApiKey: deps.geminiApiKey }),
        ...(signal === undefined ? {} : { signal }),
        ...(deps.streamTimeoutMs === undefined ? {} : { timeoutMs: deps.streamTimeoutMs }),
        ...(deps.geminiOptions === undefined ? {} : { geminiOptions: deps.geminiOptions }),
      }));

  router.post(
    API_ROUTES.CHAT,
    createAiRateLimiter(deps.aiRateLimitMax ?? LIMITS.DEFAULT_AI_RATE_LIMIT),
    validateBody(ChatRequestSchema),
    (req: Request, res: Response) => {
      void handleChatPost(req, res, deps, streamer, activeStreamsByIp, maxConcurrent);
    },
  );

  return router;
}
