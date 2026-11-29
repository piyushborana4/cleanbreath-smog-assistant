// @vitest-environment node
import type { GoogleGenAI } from '@google/genai';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/server/app';
import { getLiveAirQuality } from '../../src/server/services/aqiService';
import { streamGroundedChat } from '../../src/server/services/chatService';
import { generateCommunityChecklist } from '../../src/server/services/communityService';
import { generatePersonalizedPlan } from '../../src/server/services/planService';
import { TtlCache } from '../../src/server/utils/cache';
import { buildAqiSnapshot, buildProfile } from '../fixtures/cleanBreathFixtures';

const FORBIDDEN_LEAK_PATTERNS = [
  'RESOURCE_EXHAUSTED',
  'quota',
  'at Object.',
  '/app/applet',
  'src/server/',
  'Error:',
  'TypeError:',
];

function assertNoLeak(payloadText: string): void {
  const lower = payloadText.toLowerCase();
  for (const pattern of FORBIDDEN_LEAK_PATTERNS) {
    expect(lower).not.toContain(pattern.toLowerCase());
  }
}

describe('API upstream error sanitization (zero stack traces, paths, or raw quota leaks)', () => {
  const sampleProfile = buildProfile();
  const sampleAqi = buildAqiSnapshot();

  it('never leaks upstream RESOURCE_EXHAUSTED, quota messages, stack traces, or file paths across endpoints', async () => {
    const leakyError = new Error(
      'RESOURCE_EXHAUSTED: You exceeded your current quota at Object.<anonymous> (/app/applet/src/server/services/planService.ts:42:11)',
    );

    const brokenAi = {
      models: {
        generateContent: vi.fn(async () => {
          throw leakyError;
        }),
        generateContentStream: vi.fn(async () => {
          throw leakyError;
        }),
      },
    } as unknown as GoogleGenAI;

    const brokenFetch = vi.fn(async () => {
      throw leakyError;
    }) as unknown as typeof fetch;

    const degradedApp = createApp({
      allowedOrigins: ['http://localhost:3000'],
      fetchAirQuality: (q) =>
        getLiveAirQuality(q, {
          googleMapsApiKey: 'test-maps-key',
          fetchFn: brokenFetch,
          cache: new TtlCache(60_000, 10),
        }),
      generatePlan: (req) =>
        generatePersonalizedPlan(req.profile, req.aqi, {
          aiClient: brokenAi,
          cache: new TtlCache(60_000, 10),
        }),
      generateChecklist: (req) => generateCommunityChecklist(req, { aiClient: brokenAi }),
      streamChat: (req, onChunk, signal) =>
        streamGroundedChat(req.profile, req.aqi, req.messages, onChunk, {
          aiClient: brokenAi,
          ...(signal === undefined ? {} : { signal }),
        }),
    });

    const aqiRes = await request(degradedApp).get('/api/aqi?city=Delhi&locality=Rohini');
    expect(aqiRes.status).toBe(200);
    assertNoLeak(JSON.stringify(aqiRes.body));

    const planRes = await request(degradedApp)
      .post('/api/plan')
      .send({ profile: sampleProfile, aqi: sampleAqi });
    expect(planRes.status).toBe(200);
    expect(planRes.body.isFallback).toBe(true);
    assertNoLeak(JSON.stringify(planRes.body));

    const checklistRes = await request(degradedApp).post('/api/community/checklist').send({
      settingType: 'school',
      locality: 'Rohini',
      aqi: 245,
      category: 'very_unhealthy',
      language: 'en',
    });
    expect(checklistRes.status).toBe(200);
    assertNoLeak(JSON.stringify(checklistRes.body));

    const chatRes = await request(degradedApp)
      .post('/api/chat')
      .send({
        profile: sampleProfile,
        aqi: sampleAqi,
        messages: [{ role: 'user', text: 'Is PM2.5 dangerous?' }],
      });
    expect(chatRes.status).toBe(200);
    assertNoLeak(chatRes.text);

    // Direct unhandled route-level exception must also sanitize response via AppError
    const crashingApp = createApp({
      allowedOrigins: ['http://localhost:3000'],
      fetchAirQuality: vi.fn(async () => {
        throw leakyError;
      }),
      generatePlan: vi.fn(async () => {
        throw leakyError;
      }),
      generateChecklist: vi.fn(async () => {
        throw leakyError;
      }),
    });

    const errAqi = await request(crashingApp).get('/api/aqi?city=Delhi');
    expect(errAqi.status).toBe(500);
    assertNoLeak(JSON.stringify(errAqi.body));

    const errPlan = await request(crashingApp)
      .post('/api/plan')
      .send({ profile: sampleProfile, aqi: sampleAqi });
    expect(errPlan.status).toBe(500);
    assertNoLeak(JSON.stringify(errPlan.body));

    const errChecklist = await request(crashingApp).post('/api/community/checklist').send({
      settingType: 'school',
      locality: 'Rohini',
      aqi: 245,
      category: 'very_unhealthy',
      language: 'en',
    });
    expect(errChecklist.status).toBe(500);
    assertNoLeak(JSON.stringify(errChecklist.body));
  });
});
