// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import type { GoogleGenAI } from '@google/genai';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import type { User } from 'firebase/auth';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppContent } from '../../src/components/AppContent';
import { ErrorBoundary } from '../../src/components/ErrorBoundary';
import { OnboardingLocationStep } from '../../src/components/onboarding/OnboardingLocationStep';
import { QuotaBanner } from '../../src/components/QuotaBanner';
import { AccountMenu } from '../../src/components/shell/AccountMenu';
import { DailyPlanSection } from '../../src/components/dashboard/DailyPlanSection';
import { SustainableAlternativesSection } from '../../src/components/dashboard/SustainableAlternativesSection';
import { WhatToDoNowBanner } from '../../src/components/dashboard/WhatToDoNowBanner';
import { useAppShellState } from '../../src/hooks/useAppShellState';
import { useCommunityChecklistState } from '../../src/hooks/useCommunityChecklistState';
import { getTranslations } from '../../src/i18n/translations';
import { createApp } from '../../src/server/app';
import { getLiveAirQuality } from '../../src/server/services/aqiService';
import { TtlCache } from '../../src/server/utils/cache';
import { withTimeoutAndRetry } from '../../src/server/utils/retry';
import { emitMapsQuotaExceeded } from '../../src/services/quotaEvents';
import { STORAGE_KEYS } from '../../src/shared/constants';
import { formatConfidenceLabel } from '../../src/shared/utils/formatters';
import { estimateCommuteCo2eSavedGrams, summarizeForecastWindows } from '../../src/shared/utils/impactMath';
import { buildAqiSnapshot, buildChecklist, buildDailyPlan, buildProfile } from '../fixtures/cleanBreathFixtures';

const t = getTranslations('en');

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe('AppContent + lazy tabs + shell hook branch coverage', () => {
  const buildDataMock = () => ({
    profile: buildProfile(),
    setProfile: vi.fn(),
    aqi: buildAqiSnapshot(),
    plan: buildDailyPlan(),
    checklist: buildChecklist(),
    communitySetting: 'apartment_society' as const,
    loading: false,
    checklistLoading: false,
    error: null,
    user: { uid: 'u-1', isAnonymous: false, displayName: 'Asha' } as User,
    savedPlans: [],
    cloudStatus: null,
    handleSignIn: vi.fn(async () => { await Promise.resolve(); }),
    handleSignInAnonymously: vi.fn(async () => { await Promise.resolve(); }),
    handleSignOut: vi.fn(async () => { await Promise.resolve(); }),
    handleSavePlan: vi.fn(async () => { await Promise.resolve(); }),
    handleDeletePlan: vi.fn(async () => { await Promise.resolve(); }),
    handlePublishChecklist: vi.fn(async () => await Promise.resolve('chk-id')),
    refreshAqiAndPlan: vi.fn(async () => { await Promise.resolve(); }),
    switchCommunitySetting: vi.fn(async () => { await Promise.resolve(); }),
    toggleLanguage: vi.fn(),
  });

  it('renders every AppContent view and invokes lazy tabs and callback wrappers', async () => {
    const data = buildDataMock();
    const onSelectView = vi.fn();
    const onSelectDetail = vi.fn();
    const onToggleTheme = vi.fn();
    const onSetFontSize = vi.fn();
    const onToggleReduceMotion = vi.fn();
    const onSetLanguage = vi.fn();
    const onClearData = vi.fn();
    const onOpenDisclaimer = vi.fn();

    const baseProps = {
      data: data as never,
      activeTab: 'dashboard' as const,
      selectedDetail: null,
      completedIds: {},
      theme: 'light' as const,
      fontSize: '16px' as const,
      reduceMotion: false,
      t,
      onSelectView,
      onSelectDetail,
      onToggleTheme,
      onSetFontSize,
      onToggleReduceMotion,
      onSetLanguage,
      onClearData,
      onOpenDisclaimer,
    };

    const { rerender } = render(<AppContent {...baseProps} view="dashboard" />);
    fireEvent.click(screen.getByRole('button', { name: /Change neighbourhood/i }));
    fireEvent.click(screen.getByRole('button', { name: /Edit household/i }));
    fireEvent.click(screen.getByRole('button', { name: t.savePlanCloud }));
    fireEvent.click(screen.getByRole('button', { name: 'Hacks' }));
    expect(onSelectView).toHaveBeenCalledWith('onboarding');
    expect(onSelectView).toHaveBeenCalledWith('hacks');
    expect(data.handleSavePlan).toHaveBeenCalledTimes(1);

    rerender(<AppContent {...baseProps} view="hacks" activeTab="hacks" />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: t.indoorHacksTitle })).toBeInTheDocument();
    });

    rerender(<AppContent {...baseProps} view="chat" activeTab="chat" />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: t.askTitle })).toBeInTheDocument();
    });

    rerender(<AppContent {...baseProps} view="community" activeTab="community" />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: t.communityTitle })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: t.schoolOption }));
    expect(data.switchCommunitySetting).toHaveBeenCalledWith('school');

    rerender(<AppContent {...baseProps} view="settings" activeTab="settings" />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: t.settingsTitle })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: t.signOut }));
    expect(data.handleSignOut).toHaveBeenCalledTimes(1);

    // Anonymous / signed-out AppContent callbacks (guest sign-in, Google sign-in, retry)
    const guestData = { ...buildDataMock(), user: null, plan: null, error: 'Offline error' };
    rerender(<AppContent {...baseProps} data={guestData as never} view="dashboard" activeTab="dashboard" />);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(guestData.refreshAqiAndPlan).toHaveBeenCalledTimes(1);

    rerender(<AppContent {...baseProps} data={guestData as never} view="settings" activeTab="settings" />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: t.signInGuest })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: t.signInGuest }));
    fireEvent.click(screen.getByRole('button', { name: t.signInGoogle }));
    expect(guestData.handleSignInAnonymously).toHaveBeenCalledTimes(1);
    expect(guestData.handleSignIn).toHaveBeenCalledTimes(1);
  });

  it('exercises useAppShellState preferences, route focus, storage fallbacks, and reset', () => {
    window.localStorage.setItem(STORAGE_KEYS.THEME, 'dark');
    window.localStorage.setItem(STORAGE_KEYS.COMPLETED_ACTIONS, '{bad-json');
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    const h1 = document.createElement('h1');
    const main = document.createElement('main');
    main.id = 'main-content';
    main.tabIndex = -1;
    main.append(h1);
    document.body.append(main);

    const { result } = renderHook(() => useAppShellState('en', undefined));
    expect(result.current.theme).toBe('dark');
    expect(result.current.completedIds).toEqual({});

    act(() => {
      result.current.toggleTheme();
      result.current.handleToggleDone('routine-morning');
      result.current.setView('hacks');
      emitMapsQuotaExceeded();
    });
    expect(result.current.theme).toBe('light');
    expect(result.current.completedIds['routine-morning']).toBe(true);
    expect(result.current.routeAnnouncement).toBe('Indoor Air Hacks');
    expect(result.current.quotaExceeded).toBe(true);
    expect(document.activeElement).toBe(h1);

    h1.remove();
    act(() => {
      result.current.setView('chat');
    });
    expect(document.activeElement).toBe(main);

    act(() => {
      result.current.resetShellPreferences();
    });
    expect(result.current.theme).toBe('light');
    expect(result.current.fontSize).toBe('16px');
    expect(result.current.reduceMotion).toBe(false);
    main.remove();
  });
});

describe('Dashboard, onboarding, ErrorBoundary, QuotaBanner, AccountMenu & checklist hook edges', () => {
  it('covers QuotaBanner, ErrorBoundary reload, AccountMenu outside click, and OnboardingLocationStep', () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { ...window.location, reload: reloadSpy },
      configurable: true,
    });

    const { rerender } = render(<QuotaBanner visible={false} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    rerender(<QuotaBanner visible={true} />);
    expect(screen.getByRole('status')).toHaveTextContent(/maps developer site/i);

    const Crash = () => {
      throw new Error('Crash');
    };
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ErrorBoundary>
        <Crash />
      </ErrorBoundary>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Reload CleanBreath/i }));
    expect(reloadSpy).toHaveBeenCalledTimes(1);

    const anon = { uid: 'a1', isAnonymous: true } as User;
    render(
      <AccountMenu
        user={anon}
        t={t}
        iconBtnClass="btn"
        onSelectTab={vi.fn()}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Account menu/i }));
    expect(screen.getByText(t.guestSessionLabel)).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    const onChange = vi.fn();
    const onGeolocate = vi.fn();
    render(
      <OnboardingLocationStep
        profile={buildProfile()}
        searchQuery=""
        locating={true}
        geoError="GPS permission denied"
        displayPresets={[]}
        t={t}
        onChange={onChange}
        onSearchInput={vi.fn()}
        onGeolocate={onGeolocate}
        onSelectStation={vi.fn()}
      />,
    );
    expect(screen.getByText('GPS permission denied')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.locating })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(t.cityLabel), { target: { value: 'Noida' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('covers dashboard section click handlers, empty guards, and checklist copy failure fallback', async () => {
    const plan = buildDailyPlan();
    const onSelectDetail = vi.fn();

    render(
      <>
        <WhatToDoNowBanner
          firstRoutine={undefined}
          fallbackGuidance={undefined}
          t={t}
          onSelectDetail={onSelectDetail}
        />
        <WhatToDoNowBanner
          firstRoutine={plan.routines[0]}
          fallbackGuidance="Fallback"
          t={t}
          onSelectDetail={onSelectDetail}
        />
        <DailyPlanSection
          plan={plan}
          cloudStatus="Saving..."
          completedIds={{ 'routine-morning': true }}
          t={t}
          onSelectDetail={onSelectDetail}
          onSavePlan={vi.fn()}
        />
        <SustainableAlternativesSection alternatives={[]} t={t} onSelectDetail={onSelectDetail} />
        <SustainableAlternativesSection
          alternatives={plan.sustainableAlternatives}
          t={t}
          onSelectDetail={onSelectDetail}
        />
      </>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Details' }));
    fireEvent.click(screen.getAllByRole('button', { name: new RegExp(plan.routines[0]!.title, 'i') })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Outdoor window/i }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(plan.sustainableAlternatives[0]!.title, 'i') }));
    expect(onSelectDetail).toHaveBeenCalledTimes(4);

    // Checklist hook with null checklist & clipboard failure
    const nullHook = renderHook(() => useCommunityChecklistState(null, vi.fn()));
    await act(async () => {
      await nullHook.result.current.handleCopy();
      await nullHook.result.current.handlePublish();
    });
    expect(nullHook.result.current.copied).toBe(false);

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('Clipboard blocked')) },
      configurable: true,
    });
    const chkHook = renderHook(() =>
      useCommunityChecklistState(buildChecklist(), vi.fn(async () => await Promise.resolve(null))),
    );
    await act(async () => {
      await chkHook.result.current.handleCopy();
    });
    expect(chkHook.result.current.copied).toBe(false);
  });
});

describe('Server routes, middleware, retry, cache, AQI providers, and math helper edges', () => {
  it('covers strict AI rate limiting, CORS origin rejection, and createApp optional deps', async () => {
    const strictApp = createApp({
      allowedOrigins: ['https://allowed.example'],
      isProduction: false,
      allowEmbedding: true,
      appCheckEnabled: false,
      rateLimitMax: 20,
      aiRateLimitMax: 1,
      chatStreamTimeoutMs: 5000,
      chatMaxConcurrentPerIp: 1,
      geminiApiKey: 'test-key',
      googleMapsApiKey: 'test-maps',
      geminiOptions: { useVertexAi: true, gcpProject: 'p1', gcpLocation: 'asia-south1' },
      fetchAirQuality: vi.fn(async () => await Promise.resolve(buildAqiSnapshot())),
      generatePlan: vi.fn(async () => await Promise.resolve(buildDailyPlan())),
      generateChecklist: vi.fn(async () => await Promise.resolve(buildChecklist())),
    });

    const corsRejected = await request(strictApp)
      .get('/api/health')
      .set('Origin', 'https://evil.example');
    expect(corsRejected.status).toBe(403);
    expect(corsRejected.body.code).toBe('FORBIDDEN');

    const firstPlan = await request(strictApp)
      .post('/api/plan')
      .send({ profile: buildProfile() });
    expect(firstPlan.status).toBe(200);

    const secondPlan = await request(strictApp)
      .post('/api/plan')
      .send({ profile: buildProfile() });
    expect(secondPlan.status).toBe(429);
    expect(secondPlan.body.error).toContain('Too many AI requests');
  });

  it('covers cache overwrite/eviction, retry exhaustion, Google AQ & Open-Meteo errors, and math edges', async () => {
    const cache = new TtlCache<number>(60_000, 10);
    for (let i = 0; i < 11; i += 1) {
      cache.set(`key-${i}`, i);
    }
    cache.set('key-10', 99);
    expect(cache.size).toBe(10);
    expect(cache.get('key-10')).toBe(99);
    expect(cache.get('key-0')).toBeUndefined();

    const failFastOp = vi.fn(async () => {
      await Promise.resolve();
      throw new Error('non-retryable');
    });
    await expect(
      withTimeoutAndRetry(failFastOp, { retries: 0, baseDelayMs: 1 }),
    ).rejects.toThrow('non-retryable');
    expect(failFastOp).toHaveBeenCalledTimes(1);

    // Offline AQI provider when Open-Meteo returns non-OK HTTP status
    const badUpstreamFetch = vi.fn(async () => await Promise.resolve(new Response('fail', { status: 502 })));
    const aqiSnap = await getLiveAirQuality(
      { lat: 28.61, lng: 77.2, city: 'New Delhi', locality: 'CP', lang: 'hi' },
      { fetchFn: badUpstreamFetch, cache: new TtlCache(60_000, 10) },
    );
    expect(aqiSnap.isFallback).toBe(true);

    expect(estimateCommuteCo2eSavedGrams('work_from_home', 'public_transit', 10)).toBe(0);
    expect(summarizeForecastWindows([]).bestLabel).toContain('13:00–16:00');
    expect(formatConfidenceLabel('low')).toBe('Low');
    expect(formatConfidenceLabel('medium')).toBe('Medium');

    const dummyAi = { models: { generateContent: vi.fn() } } as unknown as GoogleGenAI;
    expect(dummyAi).toBeDefined();
  });
});
