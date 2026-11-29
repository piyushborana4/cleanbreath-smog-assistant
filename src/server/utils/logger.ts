import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { API_ROUTES, APP_SERVICE_NAME } from '../../shared/constants';

/**
 * Google Cloud Logging severity levels emitted by CleanBreath.
 */
export type LogSeverity = 'INFO' | 'WARNING' | 'ERROR';

interface CloudLoggingHttpRequest {
  requestMethod: string;
  requestUrl: string;
  status: number;
  latency: string;
  remoteIp?: string;
  userAgent?: string;
}

/**
 * Structured JSON log payload formatted for Google Cloud Logging.
 */
export interface StructuredLogEntry {
  timestamp: string;
  severity: LogSeverity;
  message: string;
  service: typeof APP_SERVICE_NAME;
  event: string;
  requestId?: string;
  method?: string;
  path?: string;
  statusCode?: number;
  durationMs?: number;
  detail?: string;
  httpRequest?: CloudLoggingHttpRequest;
  'logging.googleapis.com/trace'?: string;
}

type LogMeta = Omit<StructuredLogEntry, 'timestamp' | 'severity' | 'service' | 'event' | 'message'> & {
  message?: string;
};

/**
 * Extracts the Cloud Trace identifier from an incoming `X-Cloud-Trace-Context` header
 * formatted as `TRACE_ID/SPAN_ID;o=TRACE_TRUE`.
 */
export function formatCloudTrace(
  traceHeader: string | undefined,
  projectId = process.env.GOOGLE_CLOUD_PROJECT,
): string | undefined {
  if (!traceHeader) return undefined;
  const traceId = traceHeader.split('/', 1)[0]?.trim();
  if (!traceId || !/^[a-fA-F0-9]{16,64}$/.test(traceId)) {
    return undefined;
  }
  return projectId ? `projects/${projectId}/traces/${traceId}` : traceId;
}

/**
 * Formats a structured JSON log record compatible with Google Cloud Logging.
 */
export function buildLogRecord(
  severity: LogSeverity,
  event: string,
  meta: LogMeta = {},
): StructuredLogEntry {
  const { message, ...rest } = meta;
  return {
    timestamp: new Date().toISOString(),
    severity,
    message:
      [message, rest.detail ? `${event}: ${rest.detail}` : undefined, event].find(Boolean) ?? event,
    service: APP_SERVICE_NAME,
    event,
    ...rest,
  };
}

function writeStructuredLog(
  stream: NodeJS.WriteStream,
  severity: LogSeverity,
  event: string,
  meta: LogMeta,
): void {
  if (process.env.NODE_ENV === 'test') return;
  stream.write(`${JSON.stringify(buildLogRecord(severity, event, meta))}\n`);
}

/**
 * Emits an INFO-level structured JSON log to stdout.
 */
export function logInfo(event: string, meta: LogMeta = {}): void {
  writeStructuredLog(process.stdout, 'INFO', event, meta);
}

/**
 * Emits a WARNING-level structured JSON log to stdout.
 */
export function logWarn(event: string, meta: LogMeta = {}): void {
  writeStructuredLog(process.stdout, 'WARNING', event, meta);
}

/**
 * Emits an ERROR-level structured JSON log to stderr without exposing secrets.
 */
export function logError(event: string, meta: LogMeta = {}): void {
  writeStructuredLog(process.stderr, 'ERROR', event, meta);
}

/**
 * Express middleware attaching a per-request correlation ID and emitting Cloud Logging JSON fields.
 */
export function createRequestLogger() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();
    const incomingId = req.header('x-request-id')?.trim();
    const requestId =
      incomingId && incomingId.length > 0 ? incomingId : crypto.randomUUID().slice(0, 8);
    const trace = formatCloudTrace(req.header('x-cloud-trace-context'));
    res.setHeader('x-request-id', requestId);

    res.on('finish', () => {
      if (!req.path.startsWith('/api')) return;
      const durationMs = Date.now() - start;
      const userAgent = req.header('user-agent');
      const httpRequest: CloudLoggingHttpRequest = {
        requestMethod: req.method,
        requestUrl: [req.originalUrl, req.path, API_ROUTES.HEALTH].find(Boolean) ?? API_ROUTES.HEALTH,
        status: res.statusCode,
        latency: `${(durationMs / 1000).toFixed(3)}s`,
        ...(req.ip ? { remoteIp: req.ip } : {}),
        ...(userAgent ? { userAgent } : {}),
      };
      logInfo('api_request', {
        message: `${req.method} ${req.path} ${res.statusCode} (${durationMs}ms)`,
        requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs,
        ...(trace ? { 'logging.googleapis.com/trace': trace } : {}),
        httpRequest,
      });
    });

    next();
  };
}
