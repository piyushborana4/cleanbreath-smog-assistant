// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { User } from 'firebase/auth';
import type { SyntheticEvent } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AirQualitySnapshot } from '../../src/shared/schemas/aqi.schema';
import {
  buildFallbackCommunityChecklist,
  buildFallbackDailyPlan,
} from '../../src/shared/utils/impactMath';

const mockFetchLiveAqi = vi.fn();
const mockFetchDailyPlan = vi.fn();
const mockFetchCommunityChecklist = vi.fn();

vi.mock('../../src/services/apiClient', () => ({
  fetchLiveAqi: (...args: unknown[]) => mockFetchLiveAqi(...args),
  fetchDailyPlan: (...args: unknown[]) => mockFetchDailyPlan(...args),
  fetchCommunityChecklist: (...args: unknown[]) => mockFetchCommunityChecklist(...args),
}));

let authCallback: ((user: User | null) => void) | null = null;
const mockListUserSavedPlans = vi.fn();
const mockSavePlanToCloud = vi.fn();
const mockDeleteUserSavedPlan = vi.fn();
const mockSaveCommunityChecklistToCloud = vi.fn();
const mockSignInWithGoogle = vi.fn();
const mockSignInAsGuest = vi.fn();
const mockSignOutUser = vi.fn();

vi.mock('../../src/services/firebase', () => ({
  subscribeToAuth: (cb: (user: User | null) => void) => {
    authCallback = cb;
    return () => {
      authCallback = null;
    };
  },
  listUserSavedPlans: (...args: unknown[]) => mockListUserSavedPlans(...args),
  savePlanToCloud: (...args: unknown[]) => mockSavePlanToCloud(...args),
  deleteUserSavedPlan: (...args: unknown[]) => mockDeleteUserSavedPlan(...args),
  saveCommunityChecklistToCloud: (...args: unknown[]) => mockSaveCommunityChecklistToCloud(...args),
  signInWithGoogle: (...args: unknown[]) => mockSignInWithGoogle(...args),
  signInAsGuest: (...args: unknown[]) => mockSignInAsGuest(...args),
  signOutUser: (...args: unknown[]) => mockSignOutUser(...args),
}));

import { DEFAULT_PROFILE, useCleanBreath } from '../../src/hooks/useCleanBreath';
import { STATION_PRESETS, useOnboardingWizard } from '../../src/hooks/useOnboardingWizard';

const sampleAqi: AirQualitySnapshot = {
  locationLabel: 'Rohini Sector 13, New Delhi',
  lat: 28.73,
  lng: 77.12,
  aqi: 225,
  category: 'very_unhealthy',
  dominantPollutant: 'pm25',
  pollutants: { pm25: 165, pm10: 240, no2: 45, o3: 30 },
  forecast: [{ hourLabel: '14:00', aqi: 150, category: 'sensitive', isLowerPollutionWindow: true }],
  fetchedAt: '2026-11-27T08:00:00Z',
  source: 'Mock Station',
  isFallback: false,
};

describe('useOnboardingWizard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('handles station search, preset selection, geolocation success/error, and multi-step submit', () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();

    const { result } = renderHook(() => useOnboardingWizard(DEFAULT_PROFILE, onChange, onSubmit));

    act(() => {
      result.current.handleSearchInput('Indirapuram, Ghaziabad');
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        location: { locality: 'Indirapuram', city: 'Ghaziabad' },
      }),
    );

    act(() => {
      result.current.handleSearchInput('Dwarka');
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        location: { locality: 'Dwarka', city: 'New Delhi' },
      }),
    );

    act(() => {
      result.current.handleSearchInput('');
    });
    expect(result.current.displayPresets).toEqual(STATION_PRESETS);

    act(() => {
      result.current.handleSearchInput('Ghaziabad');
    });
    expect(result.current.displayPresets).toContainEqual(STATION_PRESETS[1]);

    act(() => {
      result.current.handleSelectStation(STATION_PRESETS[1]!);
    });
    expect(result.current.searchQuery).toBe('Indirapuram, Ghaziabad');

    // Geolocation unavailable
    const originalGeo = navigator.geolocation;
    Object.defineProperty(navigator, 'geolocation', { value: undefined, configurable: true });
    act(() => {
      result.current.handleGeolocate();
    });
    expect(result.current.geoError).toContain('unavailable');

    // Geolocation success then error
    const getCurrentPosition = vi
      .fn()
      .mockImplementationOnce((success: PositionCallback) => {
        success({
          coords: { latitude: 28.6139, longitude: 77.209 },
        } as GeolocationPosition);
      })
      .mockImplementationOnce((_success: PositionCallback, error: PositionErrorCallback) => {
        error({ code: 1, message: 'Denied' } as GeolocationPositionError);
      });
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    act(() => {
      result.current.handleGeolocate();
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        location: expect.objectContaining({
          lat: 28.6139,
          lng: 77.209,
          locality: 'Current GPS Area',
        }),
      }),
    );

    act(() => {
      result.current.handleGeolocate();
    });
    expect(result.current.geoError).toContain('permission denied');

    Object.defineProperty(navigator, 'geolocation', { value: originalGeo, configurable: true });

    // Multi-step submission
    const fakeEvent = { preventDefault: vi.fn() } as unknown as SyntheticEvent<HTMLFormElement>;
    act(() => result.current.handleFormSubmit(fakeEvent));
    expect(result.current.step).toBe(2);
    act(() => result.current.handleFormSubmit(fakeEvent));
    expect(result.current.step).toBe(3);
    act(() => result.current.handleFormSubmit(fakeEvent));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('useCleanBreath', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockFetchLiveAqi.mockReset().mockResolvedValue(sampleAqi);
    mockFetchDailyPlan
      .mockReset()
      .mockResolvedValue(buildFallbackDailyPlan(DEFAULT_PROFILE, sampleAqi));
    mockFetchCommunityChecklist.mockReset().mockResolvedValue(
      buildFallbackCommunityChecklist({
        settingType: 'apartment_society',
        locality: 'Rohini Sector 13, New Delhi',
        aqi: 225,
        category: 'very_unhealthy',
        language: 'en',
      }),
    );
    mockListUserSavedPlans.mockReset().mockResolvedValue([]);
    mockSavePlanToCloud.mockReset().mockResolvedValue(undefined);
    mockDeleteUserSavedPlan.mockReset().mockResolvedValue(undefined);
    mockSaveCommunityChecklistToCloud.mockReset().mockResolvedValue('doc-123');
    mockSignInWithGoogle.mockReset().mockResolvedValue(undefined);
    mockSignInAsGuest.mockReset().mockResolvedValue(undefined);
    mockSignOutUser.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads AQI/plan/checklist, switches community setting, toggles language, and manages cloud actions', async () => {
    const fakeUser = { uid: 'user-1', isAnonymous: false } as User;

    const { result } = renderHook(() => useCleanBreath());

    await waitFor(() => {
      expect(result.current.aqi?.aqi).toBe(225);
      expect(result.current.plan).not.toBeNull();
      expect(result.current.checklist).not.toBeNull();
    });

    // Auth state subscription
    await act(async () => {
      mockListUserSavedPlans.mockResolvedValueOnce([
        {
          id: 'plan-1',
          locationLabel: 'Rohini Sector 13, New Delhi',
          aqi: 225,
          category: 'very_unhealthy',
          personalizationSummary: 'Saved plan',
          planData: buildFallbackDailyPlan(DEFAULT_PROFILE, sampleAqi),
        },
      ]);
      authCallback?.(fakeUser);
    });
    expect(result.current.savedPlans).toHaveLength(1);

    // Switch community setting success & error
    await act(async () => {
      await result.current.switchCommunitySetting('school');
    });
    expect(result.current.communitySetting).toBe('school');

    mockFetchCommunityChecklist.mockRejectedValueOnce(new Error('Checklist error'));
    await act(async () => {
      await result.current.switchCommunitySetting('apartment_society');
    });
    expect(result.current.error).toBe('Checklist error');

    // Toggle language -> refreshes plan
    await act(async () => {
      result.current.toggleLanguage();
    });
    expect(result.current.profile.language).toBe('hi');

    // Cloud save, publish, delete
    await act(async () => {
      await result.current.handleSavePlan();
    });
    expect(result.current.cloudStatus).toBe('saved');

    mockSavePlanToCloud.mockRejectedValueOnce(new Error('Save failed'));
    await act(async () => {
      await result.current.handleSavePlan();
    });
    expect(result.current.cloudStatus).toBe('Save failed');

    let publishedId: string | null = null;
    await act(async () => {
      publishedId = await result.current.handlePublishChecklist();
    });
    expect(publishedId).toBe('doc-123');

    await act(async () => {
      await result.current.handleDeletePlan('plan-1');
    });
    expect(result.current.savedPlans).toHaveLength(0);

    // Sign-in / guest / sign-out paths
    mockSignInWithGoogle.mockRejectedValueOnce(new Error('Popup closed'));
    await act(async () => {
      await result.current.handleSignIn();
    });
    expect(result.current.cloudStatus).toBe('Popup closed');

    mockSignInAsGuest.mockRejectedValueOnce(new Error('auth/operation-not-allowed'));
    await act(async () => {
      await result.current.handleSignInAnonymously();
    });
    expect(result.current.cloudStatus).toContain('Anonymous sign-in is disabled');

    mockSignInAsGuest.mockRejectedValueOnce(new Error('Network down'));
    await act(async () => {
      await result.current.handleSignInAnonymously();
    });
    expect(result.current.cloudStatus).toBe('Network down');

    await act(async () => {
      await result.current.handleSignOut();
    });
    expect(mockSignOutUser).toHaveBeenCalledTimes(1);
    expect(result.current.cloudStatus).toBeNull();
  });

  it('captures fetchLiveAqi errors without crashing', async () => {
    mockFetchLiveAqi.mockRejectedValueOnce(new Error('AQI service offline'));
    const { result } = renderHook(() => useCleanBreath());

    await waitFor(() => {
      expect(result.current.error).toBe('AQI service offline');
    });
  });
});
