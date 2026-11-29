import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadServerConfig } from '../../src/server/config/env';

describe('loadServerConfig', () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...savedEnv };
    delete process.env.NODE_ENV;
    delete process.env.PORT;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_MAPS_API_KEY;
    delete process.env.VITE_GOOGLE_MAPS_API_KEY;
    delete process.env.APP_URL;
    delete process.env.ALLOWED_ORIGINS;
    delete process.env.ALLOW_EMBEDDING;
    delete process.env.FIREBASE_APP_CHECK_ENABLED;
    delete process.env.FIREBASE_PROJECT_NUMBER;
    delete process.env.GOOGLE_GENAI_USE_VERTEXAI;
    delete process.env.GOOGLE_CLOUD_PROJECT;
    delete process.env.GOOGLE_CLOUD_LOCATION;
  });

  afterEach(() => {
    process.env = savedEnv;
  });

  it('loads defaults for development and derives allowEmbedding from NODE_ENV when unset', () => {
    const devCfg = loadServerConfig();
    expect(devCfg.nodeEnv).toBe('development');
    expect(devCfg.port).toBe(3000);
    expect(devCfg.allowEmbedding).toBe(true);
    expect(devCfg.gcpLocation).toBe('asia-south1');

    process.env.NODE_ENV = 'production';
    const prodCfg = loadServerConfig();
    expect(prodCfg.nodeEnv).toBe('production');
    expect(prodCfg.allowEmbedding).toBe(false);
  });

  it('parses custom origins, explicit ALLOW_EMBEDDING, fallback Maps key, App Check, and Vertex AI flags', () => {
    process.env.NODE_ENV = 'production';
    process.env.PORT = '8080';
    process.env.GEMINI_API_KEY = '  gem-key  ';
    process.env.VITE_GOOGLE_MAPS_API_KEY = '  vite-maps-key ';
    process.env.APP_URL = 'https://cleanbreath.example///';
    process.env.ALLOWED_ORIGINS = 'https://app.example/, , http://127.0.0.1:4173';
    process.env.ALLOW_EMBEDDING = 'true';
    process.env.FIREBASE_APP_CHECK_ENABLED = 'TRUE';
    process.env.FIREBASE_PROJECT_NUMBER = ' 987654321 ';
    process.env.GOOGLE_GENAI_USE_VERTEXAI = 'true';
    process.env.GOOGLE_CLOUD_PROJECT = ' cleanbreath-gcp ';
    process.env.GOOGLE_CLOUD_LOCATION = '   ';

    const cfg = loadServerConfig();
    expect(cfg.port).toBe(8080);
    expect(cfg.geminiApiKey).toBe('gem-key');
    expect(cfg.googleMapsApiKey).toBe('vite-maps-key');
    expect(cfg.allowEmbedding).toBe(true);
    expect(cfg.allowedOrigins).toContain('https://cleanbreath.example');
    expect(cfg.allowedOrigins).toContain('https://app.example');
    expect(cfg.allowedOrigins).toContain('http://127.0.0.1:4173');
    expect(cfg.firebaseAppCheckEnabled).toBe(true);
    expect(cfg.firebaseProjectNumber).toBe('987654321');
    expect(cfg.useVertexAi).toBe(true);
    expect(cfg.gcpProject).toBe('cleanbreath-gcp');
    expect(cfg.gcpLocation).toBe('asia-south1');
  });
});
