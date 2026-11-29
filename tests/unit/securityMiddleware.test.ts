// @vitest-environment node
import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { applySecurityMiddleware } from '../../src/server/middleware/security';

function makeAppWithEnv(nodeEnv: string | undefined, allowEmbedding: string | undefined) {
  const prevEnv = process.env.NODE_ENV;
  const prevEmbed = process.env.ALLOW_EMBEDDING;

  if (nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = nodeEnv;

  if (allowEmbedding === undefined) delete process.env.ALLOW_EMBEDDING;
  else process.env.ALLOW_EMBEDDING = allowEmbedding;

  try {
    const app = express();
    applySecurityMiddleware(app, ['http://localhost:3000']);
    app.get('/ping', (_req, res) => {
      res.status(200).json({ ok: true });
    });
    return app;
  } finally {
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;

    if (prevEmbed === undefined) delete process.env.ALLOW_EMBEDDING;
    else process.env.ALLOW_EMBEDDING = prevEmbed;
  }
}

describe('security middleware ALLOW_EMBEDDING & NODE_ENV matrix', () => {
  afterEach(() => {
    delete process.env.ALLOW_EMBEDDING;
  });

  it('allows framing & unsafe-inline dev scripts when ALLOW_EMBEDDING is unset in development', async () => {
    const app = makeAppWithEnv('development', undefined);
    const res = await request(app).get('/ping');
    expect(res.status).toBe(200);
    expect(res.headers['x-frame-options']).toBeUndefined();
    expect(res.headers['cross-origin-resource-policy']).toBeUndefined();
    const csp = String(res.headers['content-security-policy'] ?? '');
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).toContain('https://aistudio.google.com');
  });

  it('enforces X-Frame-Options DENY, CORP same-origin, and frame-ancestors self when ALLOW_EMBEDDING=false in development', async () => {
    const app = makeAppWithEnv('development', 'false');
    const res = await request(app).get('/ping');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['cross-origin-resource-policy']).toBe('same-origin');
    const csp = String(res.headers['content-security-policy'] ?? '');
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).not.toContain('https://aistudio.google.com');
  });

  it('allows embedding in development when ALLOW_EMBEDDING=true', async () => {
    const app = makeAppWithEnv('development', 'true');
    const res = await request(app).get('/ping');
    expect(res.headers['x-frame-options']).toBeUndefined();
    const csp = String(res.headers['content-security-policy'] ?? '');
    expect(csp).toContain('https://aistudio.google.com');
  });

  it('enforces strict CSP and X-Frame-Options DENY when ALLOW_EMBEDDING is unset or false in production', async () => {
    for (const val of [undefined, 'false']) {
      const app = makeAppWithEnv('production', val);
      const res = await request(app).get('/ping');
      expect(res.headers['x-frame-options']).toBe('DENY');
      expect(res.headers['cross-origin-resource-policy']).toBe('same-origin');
      const csp = String(res.headers['content-security-policy'] ?? '');
      expect(csp).toContain("script-src 'self'");
      expect(csp).not.toContain("'unsafe-inline' https://apis.google.com");
      expect(csp).toContain("frame-ancestors 'self'");
      expect(csp).not.toContain('ws:');
    }
  });

  it('allows preview frame embedding in production only when ALLOW_EMBEDDING=true', async () => {
    const app = makeAppWithEnv('production', 'true');
    const res = await request(app).get('/ping');
    expect(res.headers['x-frame-options']).toBeUndefined();
    expect(res.headers['cross-origin-resource-policy']).toBeUndefined();
    const csp = String(res.headers['content-security-policy'] ?? '');
    expect(csp).toContain('https://aistudio.google.com');
    expect(csp).toContain('ws:');
  });
});
