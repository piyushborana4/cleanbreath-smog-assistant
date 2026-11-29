import express from 'express';
import path from 'node:path';
import { loadServerConfig } from './src/server/config/env';
import { createApp } from './src/server/app';
import { logError, logInfo } from './src/server/utils/logger';

async function startServer(): Promise<void> {
  const config = loadServerConfig();
  const app = createApp({
    geminiApiKey: config.geminiApiKey,
    googleMapsApiKey: config.googleMapsApiKey,
    allowedOrigins: config.allowedOrigins,
    isProduction: config.nodeEnv === 'production',
    allowEmbedding: config.allowEmbedding,
    rateLimitMax: config.apiRateLimitMax,
    aiRateLimitMax: config.aiRateLimitMax,
    chatStreamTimeoutMs: config.chatStreamTimeoutMs,
    chatMaxConcurrentPerIp: config.chatMaxConcurrentPerIp,
    appCheckEnabled: config.firebaseAppCheckEnabled,
    firebaseProjectNumber: config.firebaseProjectNumber,
    geminiOptions: {
      useVertexAi: config.useVertexAi,
      project: config.gcpProject,
      location: config.gcpLocation,
    },
  });

  if (config.nodeEnv === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(config.port, '0.0.0.0', () => {
    logInfo('server_started', { detail: `Listening on 0.0.0.0:${config.port}` });
  });
}

try {
  await startServer();
} catch (err: unknown) {
  logError('server_start_failed', {
    detail: err instanceof Error ? err.message : String(err),
  });
  process.exitCode = 1;
}
