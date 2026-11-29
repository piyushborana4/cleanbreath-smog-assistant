import type { User } from 'firebase/auth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildAqiSnapshot,
  buildChecklist,
  buildDailyPlan,
  buildProfile,
} from '../fixtures/cleanBreathFixtures';

const firebaseMocks = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ name: '[DEFAULT]' })),
  initializeAppCheck: vi.fn(() => ({ app: '[DEFAULT]' })),
  ReCaptchaEnterpriseProvider: vi.fn(),
  getToken: vi.fn(async () => await Promise.resolve({ token: 'app-check-tok-123' })),
  getAuth: vi.fn(() => ({ currentUser: { uid: 'u-1', isAnonymous: false } })),
  onAuthStateChanged: vi.fn((_auth: unknown, cb: (user: User | null) => void) => {
    cb(null);
    return vi.fn();
  }),
  signInAnonymously: vi.fn(async () => await Promise.resolve({ user: { uid: 'anon-1', isAnonymous: true } })),
  signInWithPopup: vi.fn(async () => await Promise.resolve({ user: { uid: 'g-1', isAnonymous: false } })),
  signOut: vi.fn(async () => {
    await Promise.resolve();
  }),
  GoogleAuthProvider: class MockGoogleAuthProvider {
    addScope = vi.fn();
    static credentialFromResult = vi.fn(() => ({ accessToken: 'oauth-access-token' }));
  },
  getFirestore: vi.fn(() => ({ db: 'mock-db' })),
  doc: vi.fn((_db: unknown, ...segments: string[]) => segments.join('/')),
  collection: vi.fn((_db: unknown, ...segments: string[]) => segments.join('/')),
  query: vi.fn((...args: unknown[]) => args),
  where: vi.fn((...args: unknown[]) => args),
  orderBy: vi.fn((...args: unknown[]) => args),
  limit: vi.fn((...args: unknown[]) => args),
  serverTimestamp: vi.fn(() => 'SERVER_TS'),
  getDoc: vi.fn(async () => await Promise.resolve({ exists: () => false })),
  getDocFromServer: vi.fn(async () => await Promise.resolve({})),
  setDoc: vi.fn(async () => {
    await Promise.resolve();
  }),
  updateDoc: vi.fn(async () => {
    await Promise.resolve();
  }),
  deleteDoc: vi.fn(async () => {
    await Promise.resolve();
  }),
  getDocs: vi.fn(async () => await Promise.resolve({ docs: [] })),
}));

vi.mock('firebase/app', () => ({ initializeApp: firebaseMocks.initializeApp }));
vi.mock('firebase/app-check', () => ({
  getToken: firebaseMocks.getToken,
  initializeAppCheck: firebaseMocks.initializeAppCheck,
  ReCaptchaEnterpriseProvider: firebaseMocks.ReCaptchaEnterpriseProvider,
}));
vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: firebaseMocks.GoogleAuthProvider,
  getAuth: firebaseMocks.getAuth,
  onAuthStateChanged: firebaseMocks.onAuthStateChanged,
  signInAnonymously: firebaseMocks.signInAnonymously,
  signInWithPopup: firebaseMocks.signInWithPopup,
  signOut: firebaseMocks.signOut,
}));
vi.mock('firebase/firestore', () => ({
  collection: firebaseMocks.collection,
  deleteDoc: firebaseMocks.deleteDoc,
  doc: firebaseMocks.doc,
  getDoc: firebaseMocks.getDoc,
  getDocFromServer: firebaseMocks.getDocFromServer,
  getDocs: firebaseMocks.getDocs,
  getFirestore: firebaseMocks.getFirestore,
  limit: firebaseMocks.limit,
  orderBy: firebaseMocks.orderBy,
  query: firebaseMocks.query,
  serverTimestamp: firebaseMocks.serverTimestamp,
  setDoc: firebaseMocks.setDoc,
  updateDoc: firebaseMocks.updateDoc,
  where: firebaseMocks.where,
}));

import {
  fetchCommunityChecklist,
  fetchDailyPlan,
  fetchLiveAqi,
  streamAssistantChat,
} from '../../src/services/apiClient';
import * as firebaseFacade from '../../src/services/firebase';
import {
  getAccessToken,
  getAppCheckToken,
  signInAsGuest,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
} from '../../src/services/firebaseClient';
import {
  deleteUserSavedPlan,
  listUserSavedPlans,
  saveCommunityChecklistToCloud,
  savePlanToCloud,
} from '../../src/services/firebasePlans';
import { listGoogleChatSpaces, sendGoogleChatMessage } from '../../src/services/googleChatService';
import { emitMapsQuotaExceeded, subscribeMapsQuotaExceeded } from '../../src/services/quotaEvents';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('firebaseClient, firebasePlans, and firebase barrel facade', () => {
  it('supports auth sign-in, guest sign-in, sign-out, subscriptions, and App Check token lookup', async () => {
    expect(firebaseFacade.getAppCheckToken).toBe(getAppCheckToken);
    expect(await getAppCheckToken()).toBeNull();

    const cb = vi.fn();
    const unsub = subscribeToAuth(cb);
    expect(cb).toHaveBeenCalledWith(null);
    expect(typeof unsub).toBe('function');

    const googleRes = await signInWithGoogle();
    expect(googleRes.accessToken).toBe('oauth-access-token');
    expect(getAccessToken()).toBe('oauth-access-token');

    const guest = await signInAsGuest();
    expect(guest.uid).toBe('anon-1');

    await signOutUser();
    expect(getAccessToken()).toBeNull();
  });

  it('initializes Firebase App Check when VITE_RECAPTCHA_ENTERPRISE_SITE_KEY and window exist', async () => {
    vi.stubGlobal('window', new EventTarget());
    vi.stubEnv('VITE_RECAPTCHA_ENTERPRISE_SITE_KEY', 'site-key-123');
    vi.resetModules();

    const freshClient = await import('../../src/services/firebaseClient');
    expect(firebaseMocks.initializeAppCheck).toHaveBeenCalledTimes(1);
    expect(await freshClient.getAppCheckToken()).toBe('app-check-tok-123');

    firebaseMocks.getToken.mockRejectedValueOnce(new Error('app check failed'));
    expect(await freshClient.getAppCheckToken()).toBeNull();
  });

  it('saves plans (create and update profile branches), lists valid plans, deletes, and publishes checklists', async () => {
    const user = { uid: 'user-1', isAnonymous: false, displayName: 'Asha' } as User;
    const profile = buildProfile();
    const aqi = buildAqiSnapshot();
    const plan = buildDailyPlan();

    firebaseMocks.getDoc.mockResolvedValueOnce({ exists: () => false });
    const createdPlanId = await savePlanToCloud(user, profile, aqi, plan);
    expect(createdPlanId).toMatch(/^plan-/);
    expect(firebaseMocks.setDoc).toHaveBeenCalled();

    firebaseMocks.getDoc.mockResolvedValueOnce({ exists: () => true });
    const anonUser = { uid: 'anon-2', isAnonymous: true, displayName: null } as User;
    await savePlanToCloud(anonUser, profile, aqi, plan);
    expect(firebaseMocks.updateDoc).toHaveBeenCalled();

    firebaseMocks.getDocs.mockResolvedValueOnce({
      docs: [
        {
          id: 'plan-1',
          data: () => ({
            locationLabel: aqi.locationLabel,
            aqi: aqi.aqi,
            category: aqi.category,
            personalizationSummary: plan.personalizationSummary,
            planData: plan,
          }),
        },
        {
          id: 'plan-corrupt',
          data: () => ({ bad: true }),
        },
      ],
    } as never);
    const listed = await listUserSavedPlans(user);
    expect(listed).toHaveLength(1);
    expect(listed[0]?.id).toBe('plan-1');

    await expect(deleteUserSavedPlan(user, '../bad-id')).rejects.toThrow('Invalid plan identifier');
    await deleteUserSavedPlan(user, 'plan-1');
    expect(firebaseMocks.deleteDoc).toHaveBeenCalledTimes(1);

    const checklistId = await saveCommunityChecklistToCloud(user, buildChecklist(), true);
    expect(checklistId).toMatch(/^chk-/);
  });

  it('serializes Firestore permission failures with operation and auth context', async () => {
    const user = { uid: 'user-1', isAnonymous: false, displayName: null } as User;
    firebaseMocks.setDoc.mockRejectedValueOnce(new Error('PERMISSION_DENIED'));
    await expect(savePlanToCloud(user, buildProfile(), buildAqiSnapshot(), buildDailyPlan())).rejects.toThrow(
      '"operationType":"write"',
    );

    firebaseMocks.getDocs.mockRejectedValueOnce(new Error('INDEX_REQUIRED'));
    await expect(listUserSavedPlans(user)).rejects.toThrow('"operationType":"list"');

    firebaseMocks.deleteDoc.mockRejectedValueOnce(new Error('DELETE_BLOCKED'));
    await expect(deleteUserSavedPlan(user, 'plan-1')).rejects.toThrow('"operationType":"delete"');

    firebaseMocks.setDoc.mockRejectedValueOnce(new Error('PUBLISH_BLOCKED'));
    await expect(saveCommunityChecklistToCloud(user, buildChecklist())).rejects.toThrow(
      '"operationType":"create"',
    );
  });
});

describe('googleChatService, quotaEvents, and apiClient', () => {
  it('lists Google Chat spaces and sends messages with success and error branches', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ spaces: [{ name: 'spaces/AAA', displayName: 'RWA Alerts' }] }),
      )
      .mockResolvedValueOnce(new Response('Forbidden space', { status: 403 }))
      .mockResolvedValueOnce(Response.json({ name: 'spaces/AAA/messages/1' }))
      .mockResolvedValueOnce(new Response('Send rejected', { status: 400 }));
    vi.stubGlobal('fetch', fetchMock);

    const spaces = await listGoogleChatSpaces('tok-1');
    expect(spaces).toHaveLength(1);
    expect(spaces[0]?.name).toBe('spaces/AAA');

    await expect(listGoogleChatSpaces('tok-1')).rejects.toThrow('Failed to list Google Chat spaces');
    await expect(sendGoogleChatMessage('tok-1', 'spaces/AAA', 'Alert!')).resolves.toBeUndefined();
    await expect(sendGoogleChatMessage('tok-1', 'spaces/AAA', 'Alert!')).rejects.toThrow(
      'Failed to send Google Chat message',
    );
  });

  it('dispatches and unsubscribes Maps quota exceeded events safely with or without window', () => {
    emitMapsQuotaExceeded();
    const unsubNoop = subscribeMapsQuotaExceeded(vi.fn());
    unsubNoop();

    const winTarget = new EventTarget();
    vi.stubGlobal('window', winTarget);
    const handler = vi.fn();
    const unsub = subscribeMapsQuotaExceeded(handler);
    emitMapsQuotaExceeded();
    expect(handler).toHaveBeenCalledTimes(1);
    unsub();
    emitMapsQuotaExceeded();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('handles AQI lat/lng params, quota events, HTTP error JSON/non-JSON, and SSE error/missing-body branches', async () => {
    vi.stubGlobal('window', new EventTarget());
    const quotaSpy = vi.fn();
    const unsub = subscribeMapsQuotaExceeded(quotaSpy);

    const aqiPayload = buildAqiSnapshot({ mapsQuotaExceeded: true });
    const planPayload = buildDailyPlan();
    const chkPayload = buildChecklist();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json(aqiPayload))
      .mockResolvedValueOnce(Response.json({ error: 'Rate limit exceeded' }, { status: 429 }))
      .mockResolvedValueOnce(Response.json(planPayload))
      .mockResolvedValueOnce(new Response('Bad gateway html', { status: 502 }))
      .mockResolvedValueOnce(Response.json(chkPayload));
    vi.stubGlobal('fetch', fetchMock);

    const snap = await fetchLiveAqi({ lat: 28.61, lng: 77.2, lang: 'en' });
    expect(snap.aqi).toBe(aqiPayload.aqi);
    expect(quotaSpy).toHaveBeenCalledTimes(1);

    await expect(fetchLiveAqi({ city: 'Delhi', lang: 'en' })).rejects.toThrow('Rate limit exceeded');
    expect(quotaSpy).toHaveBeenCalledTimes(2);

    const plan = await fetchDailyPlan({ profile: buildProfile(), aqi: aqiPayload });
    expect(plan.routines).toHaveLength(3);

    await expect(fetchDailyPlan({ profile: buildProfile(), aqi: aqiPayload })).rejects.toThrow(
      'Request failed (502)',
    );

    const checklist = await fetchCommunityChecklist({
      settingType: 'school',
      locality: 'Rohini',
      aqi: 220,
      category: 'very_unhealthy',
      language: 'en',
    });
    expect(checklist.items).toHaveLength(4);

    // SSE: non-OK error, missing body, and SSE error event
    const sseEncoder = new TextEncoder();
    const errorStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(sseEncoder.encode('data: {"type":"chunk","text":"Part "}\n\n'));
        controller.enqueue(
          sseEncoder.encode('data: {"type":"error","message":"Stream aborted safely"}\n\n'),
        );
        controller.close();
      },
    });
    const chatFetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: 'Too many streams' }, { status: 429 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(errorStream, { status: 200 }));
    vi.stubGlobal('fetch', chatFetchMock);

    await expect(
      streamAssistantChat(
        { profile: buildProfile(), messages: [{ role: 'user', text: 'Hi' }] },
        vi.fn(),
      ),
    ).rejects.toThrow('Too many streams');

    await expect(
      streamAssistantChat(
        { profile: buildProfile(), messages: [{ role: 'user', text: 'Hi' }] },
        vi.fn(),
      ),
    ).rejects.toThrow('Streaming response unavailable');

    const chunkSpy = vi.fn();
    await expect(
      streamAssistantChat(
        { profile: buildProfile(), messages: [{ role: 'user', text: 'Hi' }] },
        chunkSpy,
      ),
    ).rejects.toThrow('Stream aborted safely');
    expect(chunkSpy).toHaveBeenCalledWith('Part ');

    unsub();
  });
});
