// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatAssistant } from '../../src/components/ChatAssistant';
import { GoogleChatPanel } from '../../src/components/GoogleChatPanel';
import { getTranslations } from '../../src/i18n/translations';
import {
  createAppCheckMiddleware,
  resetAppCheckJwksCache,
  verifyAppCheckJwt,
} from '../../src/server/middleware/appCheck';
import { TtlCache } from '../../src/server/utils/cache';
import { buildFallbackDailyPlan } from '../../src/shared/utils/impactMath';
import { buildAqiSnapshot, buildChecklist, buildDailyPlan, buildProfile } from '../fixtures/cleanBreathFixtures';

const firebaseMocks = vi.hoisted(() => ({
  getAccessToken: vi.fn<() => string | null>(() => null),
  signInWithGoogle: vi.fn(async () => await Promise.resolve({ user: { uid: 'g1' }, accessToken: 'tok-chat' })),
  signInAsGuest: vi.fn(async () => await Promise.resolve({ uid: 'anon-1', isAnonymous: true })),
  signOutUser: vi.fn(async () => {
    await Promise.resolve();
  }),
  subscribeToAuth: vi.fn((cb: (user: User | null) => void) => {
    cb(null);
    return vi.fn();
  }),
  listUserSavedPlans: vi.fn(async () => await Promise.resolve([])),
  savePlanToCloud: vi.fn(async () => await Promise.resolve('plan-1')),
  deleteUserSavedPlan: vi.fn(async () => {
    await Promise.resolve();
  }),
  saveCommunityChecklistToCloud: vi.fn(async () => await Promise.resolve('chk-1')),
}));

const chatServiceMocks = vi.hoisted(() => ({
  listGoogleChatSpaces: vi.fn(async () => await Promise.resolve([{ name: 'spaces/RWA', displayName: 'RWA Alerts' }])),
  sendGoogleChatMessage: vi.fn(async () => {
    await Promise.resolve();
  }),
}));

const apiMocks = vi.hoisted(() => ({
  streamAssistantChat: vi.fn(async () => {
    await Promise.resolve();
  }),
  fetchLiveAqi: vi.fn(async () => await Promise.resolve(buildAqiSnapshot())),
  fetchDailyPlan: vi.fn(async () => await Promise.resolve(buildDailyPlan())),
  fetchCommunityChecklist: vi.fn(async () => await Promise.resolve(buildChecklist())),
}));

vi.mock('../../src/services/firebase', () => firebaseMocks);
vi.mock('../../src/services/googleChatService', () => chatServiceMocks);
vi.mock('../../src/services/apiClient', () => apiMocks);

import { useChatAssistant } from '../../src/hooks/useChatAssistant';
import { useCleanBreathAuth } from '../../src/hooks/useCleanBreathAuth';
import { useGoogleChatSpaces } from '../../src/hooks/useGoogleChatSpaces';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  resetAppCheckJwksCache();
});

describe('GoogleChatPanel and useGoogleChatSpaces coverage', () => {
  it('authenticates with Google, loads spaces, handles Confirm & Cancel, and handles errors', async () => {
    const aqi = buildAqiSnapshot();
    const plan = buildDailyPlan();
    firebaseMocks.getAccessToken.mockReturnValue(null);

    render(<GoogleChatPanel aqi={aqi} plan={plan} user={null} />);

    // 1. Initial sign-in button triggers auth + space fetch
    fireEvent.click(screen.getByRole('button', { name: /Sign in with Google \(Chat\)/i }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Target Space:/i)).toBeInTheDocument();
    });

    // 2. Request confirm -> Cancel -> Request confirm -> Confirm & Send
    fireEvent.click(screen.getByRole('button', { name: /Broadcast Alert/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(screen.getByRole('button', { name: /Broadcast Alert/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Target Space:/i), { target: { value: 'spaces/RWA' } });
    fireEvent.click(screen.getByRole('button', { name: /Broadcast Alert/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Send/i }));

    await waitFor(() => {
      expect(chatServiceMocks.sendGoogleChatMessage).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('status')).toHaveTextContent(
        'Successfully broadcasted smog alert to Google Chat!',
      );
    });
  });

  it('surfaces errors cleanly for Google Chat sign-in, listing, empty spaces reload, and send failures', async () => {
    const aqi = buildAqiSnapshot();
    const plan = buildDailyPlan();

    firebaseMocks.getAccessToken.mockReturnValueOnce('existing-token');
    chatServiceMocks.listGoogleChatSpaces.mockResolvedValueOnce([]);
    render(<GoogleChatPanel aqi={aqi} plan={plan} user={null} />);

    fireEvent.click(screen.getByRole('button', { name: /Load Google Chat Spaces/i }));
    await waitFor(() => {
      expect(chatServiceMocks.listGoogleChatSpaces).toHaveBeenCalledWith('existing-token');
    });

    const { result } = renderHook(() => useGoogleChatSpaces(aqi, plan));

    firebaseMocks.signInWithGoogle.mockRejectedValueOnce(new Error('OAuth popup closed'));
    await act(async () => {
      await result.current.handleAuthAndFetch();
    });
    expect(result.current.statusMessage).toBe('OAuth popup closed');

    chatServiceMocks.listGoogleChatSpaces.mockRejectedValueOnce(new Error('Spaces API 403'));
    await act(async () => {
      await result.current.fetchSpaces('tok-1');
    });
    expect(result.current.statusMessage).toBe('Spaces API 403');

    firebaseMocks.getAccessToken.mockReturnValue('tok-ready');
    const readyHook = renderHook(() => useGoogleChatSpaces(aqi, plan));
    chatServiceMocks.listGoogleChatSpaces.mockResolvedValueOnce([{ name: 'spaces/S1', displayName: 'Team' }]);
    await act(async () => {
      await readyHook.result.current.fetchSpaces('tok-ready');
    });
    chatServiceMocks.sendGoogleChatMessage.mockRejectedValueOnce(new Error('Send denied'));
    await act(async () => {
      await readyHook.result.current.handleConfirmSendAlert();
    });
    expect(readyHook.result.current.statusMessage).toBe('Send denied');
  });
});

describe('useChatAssistant, ChatAssistant Hindi starters, and useCleanBreathAuth error branches', () => {
  it('handles streaming stop abort and non-abort errors, and renders Hindi starter prompts', async () => {
    const hiProfile = buildProfile({ language: 'hi' });
    const aqi = buildAqiSnapshot();
    const tHi = getTranslations('hi');

    render(<ChatAssistant profile={hiProfile} aqi={aqi} t={tHi} />);
    expect(screen.getByText(/क्या आज बच्चों का बाहर खेलना सुरक्षित है/)).toBeInTheDocument();

    apiMocks.streamAssistantChat.mockRejectedValueOnce(new Error('Stream failed'));
    const { result } = renderHook(() => useChatAssistant(hiProfile, aqi));
    await act(async () => {
      await result.current.sendQuestion('Open windows?');
    });
    expect(result.current.chatError).toBe('Stream failed');

    act(() => {
      result.current.handleStop();
    });
    expect(result.current.streaming).toBe(false);
  });

  it('handles Firebase anonymous restriction messages, sign-in errors, and checklist publish failures', async () => {
    const profile = buildProfile();
    const aqi = buildAqiSnapshot();
    const plan = buildDailyPlan();
    const checklist = buildChecklist();

    const { result } = renderHook(() => useCleanBreathAuth(profile, aqi, plan, checklist));

    firebaseMocks.signInWithGoogle.mockRejectedValueOnce(new Error('Popup cancelled'));
    await act(async () => {
      await result.current.handleSignIn();
    });
    expect(result.current.cloudStatus).toBe('Popup cancelled');

    firebaseMocks.signInAsGuest.mockRejectedValueOnce(new Error('auth/operation-not-allowed'));
    await act(async () => {
      await result.current.handleSignInAnonymously();
    });
    expect(result.current.cloudStatus).toContain('Anonymous sign-in is disabled in Firebase Console');

    firebaseMocks.signInAsGuest.mockRejectedValueOnce(new Error('auth/admin-restricted-operation'));
    await act(async () => {
      await result.current.handleSavePlan();
    });
    expect(result.current.cloudStatus).toContain('Anonymous sign-in is disabled in Firebase Console');

    firebaseMocks.saveCommunityChecklistToCloud.mockRejectedValueOnce(new Error('Firestore denied'));
    await act(async () => {
      const published = await result.current.handlePublishChecklist();
      expect(published).toBeNull();
    });

    const emptyAuth = renderHook(() => useCleanBreathAuth(profile, aqi, plan, null));
    await act(async () => {
      const published = await emptyAuth.result.current.handlePublishChecklist();
      expect(published).toBeNull();
    });
  });
});

describe('Server utility, App Check, and Hindi fallback plan branch coverage', () => {
  it('expires cached entries cleanly when TTL elapses using fake timers', () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(2000, 10);
    cache.set('k1', 'v1');
    expect(cache.get('k1')).toBe('v1');

    vi.advanceTimersByTime(2500);
    expect(cache.get('k1')).toBeUndefined();
    expect(cache.size).toBe(0);
  });

  it('builds Hindi and purifier-owning fallback plans covering all conditional branches', () => {
    const hiPurifierPlan = buildFallbackDailyPlan(
      buildProfile({
        language: 'hi',
        ownsAirPurifier: true,
        commuteMode: 'two_wheeler',
        household: {
          householdSize: 2,
          hasChildren: false,
          hasElderly: false,
          hasRespiratorySensitivity: false,
          hasPets: false,
        },
      }),
      buildAqiSnapshot({ aqi: 120, category: 'sensitive' }),
    );
    expect(hiPurifierPlan.personalizationSummary).toContain('ऑफलाइन-सुरक्षित योजना');
    expect(hiPurifierPlan.indoorHacks[0]?.title).toBe('Single-Room Clean-Air Zone');
    expect(hiPurifierPlan.outdoorWindow.guidance).toContain('Schedule outdoor errands');
  });

  it('rejects invalid JWKS fetches, missing projectNumber claims, and malformed App Check tokens', async () => {
    const failFetch = vi.fn(async () => await Promise.resolve(new Response('nope', { status: 503 })));
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'kid-1' })).toString('base64url');
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const payload = Buffer.from(JSON.stringify({ exp: futureExp })).toString('base64url');
    const token = `${header}.${payload}.sig`;

    await expect(verifyAppCheckJwt(token, '', failFetch)).rejects.toThrow(
      'Failed to load Firebase App Check JWKS (503)',
    );

    const mw = createAppCheckMiddleware({
      enabled: true,
      projectNumber: '123',
      fetchFn: vi.fn(async () => await Promise.resolve(Response.json({ keys: [] }))),
    });

    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const next = vi.fn();
    mw(
      { path: '/aqi', header: () => token } as never,
      { status } as never,
      next,
    );
    await waitFor(() => {
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith(expect.objectContaining({ code: 'AUTH_ERROR' }));
    });

    resetAppCheckJwksCache();
    const errorMw = createAppCheckMiddleware({
      enabled: true,
      projectNumber: '',
      fetchFn: failFetch,
    });
    const errJson = vi.fn();
    const errStatus = vi.fn(() => ({ json: errJson }));
    errorMw(
      { path: '/aqi', header: () => token } as never,
      { status: errStatus } as never,
      vi.fn(),
    );
    await waitFor(() => {
      expect(errStatus).toHaveBeenCalledWith(401);
    });
  });
});
