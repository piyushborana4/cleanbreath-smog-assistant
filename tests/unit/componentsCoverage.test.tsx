// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommunityChecklist } from '../../src/components/CommunityChecklist';
import { ErrorBoundary } from '../../src/components/ErrorBoundary';
import { IndoorHacksPanel } from '../../src/components/IndoorHacksPanel';
import { OnboardingWizard } from '../../src/components/OnboardingWizard';
import {
  RecommendationDetailView,
  type RecommendationDetailItem,
} from '../../src/components/RecommendationDetailView';
import { SettingsView } from '../../src/components/SettingsView';
import { StitchShell } from '../../src/components/StitchShell';
import {
  getAlternativeIcon,
  getAqiBannerStyle,
} from '../../src/components/dashboard/dashboardMeta';
import { DEFAULT_PROFILE } from '../../src/hooks/useCleanBreath';
import { getTranslations } from '../../src/i18n/translations';
import type { AirQualitySnapshot } from '../../src/shared/schemas/aqi.schema';
import {
  buildFallbackCommunityChecklist,
  buildFallbackDailyPlan,
} from '../../src/shared/utils/impactMath';

const t = getTranslations('en');

const sampleAqi: AirQualitySnapshot = {
  locationLabel: 'Rohini Sector 13, New Delhi',
  lat: 28.73,
  lng: 77.12,
  aqi: 245,
  category: 'very_unhealthy',
  dominantPollutant: 'pm25',
  pollutants: { pm25: 175, pm10: 255, no2: 48, o3: 32 },
  forecast: [{ hourLabel: '14:00', aqi: 155, category: 'unhealthy', isLowerPollutionWindow: true }],
  fetchedAt: '2026-11-27T08:00:00Z',
  source: 'Test Station',
  isFallback: false,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders children normally and shows accessible alert fallback when child throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const Boom = () => {
      throw new Error('Test render crash');
    };

    const { rerender } = render(
      <ErrorBoundary>
        <p>Healthy child</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('Healthy child')).toBeInTheDocument();

    rerender(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: /Reload CleanBreath/i })).toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalled();
  });
});

describe('SettingsView', () => {
  it('handles language, font size, theme, reduced motion, auth, saved plan deletion, and clear data', () => {
    const onSetLanguage = vi.fn();
    const onSetFontSize = vi.fn();
    const onToggleTheme = vi.fn();
    const onToggleReduceMotion = vi.fn();
    const onSignIn = vi.fn();
    const onSignInGuest = vi.fn();
    const onSignOut = vi.fn();
    const onDeletePlan = vi.fn();
    const onClearData = vi.fn();

    const { rerender } = render(
      <SettingsView
        language="en"
        theme="light"
        fontSize="16px"
        reduceMotion={false}
        user={null}
        savedPlans={[]}
        cloudStatus={null}
        t={t}
        onSetLanguage={onSetLanguage}
        onSetFontSize={onSetFontSize}
        onToggleTheme={onToggleTheme}
        onToggleReduceMotion={onToggleReduceMotion}
        onSignIn={onSignIn}
        onSignInGuest={onSignInGuest}
        onSignOut={onSignOut}
        onDeletePlan={onDeletePlan}
        onClearData={onClearData}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /हिन्दी/i }));
    expect(onSetLanguage).toHaveBeenCalledWith('hi');

    fireEvent.click(screen.getByRole('button', { name: '18px' }));
    expect(onSetFontSize).toHaveBeenCalledWith('18px');

    fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('switch'));
    expect(onToggleReduceMotion).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole('button', { name: t.signInGuest }));
    expect(onSignInGuest).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: t.signInGoogle }));
    expect(onSignIn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: t.clearDataBtn }));
    expect(onClearData).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent(t.clearedNotice);

    // Signed in as anonymous guest with saved plans + cloud status
    const guestUser = { uid: 'guest-1', isAnonymous: true } as User;
    rerender(
      <SettingsView
        language="hi"
        theme="dark"
        fontSize="20px"
        reduceMotion={true}
        user={guestUser}
        savedPlans={[
          {
            id: 'plan-1',
            locationLabel: 'Rohini, New Delhi',
            aqi: 245,
            category: 'very_unhealthy',
            personalizationSummary: 'Keep windows shut',
            planData: buildFallbackDailyPlan(DEFAULT_PROFILE, sampleAqi),
          },
        ]}
        cloudStatus="Saving..."
        t={t}
        onSetLanguage={onSetLanguage}
        onSetFontSize={onSetFontSize}
        onToggleTheme={onToggleTheme}
        onToggleReduceMotion={onToggleReduceMotion}
        onSignIn={onSignIn}
        onSignInGuest={onSignInGuest}
        onSignOut={onSignOut}
        onDeletePlan={onDeletePlan}
        onClearData={onClearData}
      />,
    );

    expect(screen.getByText('Saving...')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: t.switchGoogle }));
    expect(onSignIn).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: t.signOut }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: /Remove saved plan for Rohini/i }));
    expect(onDeletePlan).toHaveBeenCalledWith('plan-1');
  });
});

describe('CommunityChecklist', () => {
  it('toggles settings, checks items, copies share text, and publishes to cloud', async () => {
    const checklist = buildFallbackCommunityChecklist({
      settingType: 'apartment_society',
      locality: 'Rohini Sector 13, New Delhi',
      aqi: 245,
      category: 'very_unhealthy',
      language: 'en',
    });
    const onSwitchSetting = vi.fn();
    const onPublishCloud = vi.fn().mockResolvedValue('cloud-doc-1');
    const onSignInGuest = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { rerender } = render(
      <CommunityChecklist
        checklist={checklist}
        setting="apartment_society"
        loading={false}
        t={t}
        user={null}
        onSwitchSetting={onSwitchSetting}
        onPublishCloud={onPublishCloud}
        onSignInGuest={onSignInGuest}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: t.schoolOption }));
    expect(onSwitchSetting).toHaveBeenCalledWith('school');

    fireEvent.click(screen.getByRole('button', { name: t.savePlanCloud }));
    await waitFor(() => {
      expect(onPublishCloud).toHaveBeenCalledTimes(1);
    });

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]!);
    expect(screen.getByText(/1 of \d+ actions active/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: t.shareBtn }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(checklist.shareableText);
      expect(screen.getByRole('status')).toHaveTextContent(t.copiedNotice);
    });

    rerender(
      <CommunityChecklist
        checklist={checklist}
        setting="school"
        loading={true}
        t={t}
        user={{ uid: 'u1' } as User}
        onSwitchSetting={onSwitchSetting}
        onPublishCloud={onPublishCloud}
        onSignInGuest={onSignInGuest}
      />,
    );

    expect(screen.getByText(/Updating community checklist/i)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(`^(${t.savePlanCloud}|${t.savedSuccess})$`, 'i'),
      }),
    );
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: new RegExp(`^${t.savedSuccess}$`, 'i') }),
      ).toBeInTheDocument();
    });
  });
});

describe('IndoorHacksPanel and RecommendationDetailView', () => {
  it('filters indoor hacks by budget, opens detail view, and toggles completion', () => {
    const plan = buildFallbackDailyPlan(DEFAULT_PROFILE, sampleAqi);
    const onSelectDetail = vi.fn();

    render(
      <IndoorHacksPanel
        hacks={plan.indoorHacks}
        loading={false}
        t={t}
        onSelectDetail={onSelectDetail}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Free' }));
    fireEvent.click(screen.getByRole('button', { name: 'Moderate' }));
    if (screen.queryByRole('button', { name: 'Show all hacks' })) {
      fireEvent.click(screen.getByRole('button', { name: 'Show all hacks' }));
    } else {
      fireEvent.click(screen.getByRole('button', { name: /^All \(/i }));
    }

    const firstHack = plan.indoorHacks.slice().sort((a, b) => a.rank - b.rank)[0]!;
    const escapedTitle = firstHack.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    fireEvent.click(screen.getByRole('button', { name: new RegExp(escapedTitle, 'i') }));
    expect(onSelectDetail).toHaveBeenCalledTimes(1);

    const detailItem: RecommendationDetailItem = onSelectDetail.mock.calls[0]![0];
    const onToggleDone = vi.fn();
    const onBack = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <RecommendationDetailView
        item={detailItem}
        isDone={false}
        theme="light"
        t={t}
        onToggleDone={onToggleDone}
        onBack={onBack}
        onToggleTheme={onToggleTheme}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Mark as done today/i }));
    expect(onToggleDone).toHaveBeenCalledWith(detailItem.id);
    fireEvent.click(screen.getByRole('button', { name: /Switch to dark theme/i }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe('OnboardingWizard step interactions', () => {
  it('updates locality, station preset, household sensitivity toggles, and lifestyle options', () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    const onSkip = vi.fn();

    render(
      <OnboardingWizard
        profile={DEFAULT_PROFILE}
        theme="light"
        loading={false}
        t={t}
        onChange={onChange}
        onSubmit={onSubmit}
        onSkip={onSkip}
        onToggleTheme={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Search city or locality/i), {
      target: { value: '' },
    });
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[1]!);

    fireEvent.change(screen.getByLabelText(t.localityLabel), { target: { value: 'Pitampura' } });
    expect(onChange).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Next: Household/i }));

    fireEvent.click(screen.getByRole('checkbox', { name: /Kids \(under 12\)/i }));
    fireEvent.change(screen.getByLabelText(t.householdSizeLabel), { target: { value: '5' } });

    fireEvent.click(screen.getByRole('button', { name: /Next: Lifestyle/i }));

    fireEvent.click(screen.getByRole('radio', { name: /Two-Wheeler/i }));
    fireEvent.click(screen.getByRole('radio', { name: /Independent House/i }));
    fireEvent.click(screen.getByRole('radio', { name: /Yes, I have one/i }));
    fireEvent.click(screen.getByRole('radio', { name: /^Moderate$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Back/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next: Lifestyle/i }));
    fireEvent.click(screen.getByRole('button', { name: /See today’s air plan/i }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('StitchShell account menu, footer link, and dashboardMeta coverage', () => {
  it('handles account menu open/close, Google sign-in, Settings navigation, sign-out, and disclaimer link', () => {
    const onSelectTab = vi.fn();
    const onSignIn = vi.fn();
    const onSignOut = vi.fn();
    const onOpenDisclaimer = vi.fn();

    const { rerender } = render(
      <StitchShell
        activeTab="dashboard"
        locationLabel="Rohini Sector 13, New Delhi"
        language="en"
        theme="light"
        t={t}
        user={null}
        onSelectTab={onSelectTab}
        onOpenOnboarding={vi.fn()}
        onToggleTheme={vi.fn()}
        onToggleLanguage={vi.fn()}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
        onOpenDisclaimer={onOpenDisclaimer}
      >
        <main id="main-content">Content</main>
      </StitchShell>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Account menu/i }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Account menu/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: t.signInGoogle }));
    expect(onSignIn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: t.notMedicalAdviceLink }));
    expect(onOpenDisclaimer).toHaveBeenCalledTimes(1);

    const signedInUser = {
      uid: 'u1',
      isAnonymous: false,
      displayName: 'Asha',
      email: 'asha@example.com',
    } as User;

    rerender(
      <StitchShell
        activeTab="hacks"
        locationLabel="Rohini Sector 13, New Delhi"
        language="en"
        theme="dark"
        t={t}
        user={signedInUser}
        onSelectTab={onSelectTab}
        onOpenOnboarding={vi.fn()}
        onToggleTheme={vi.fn()}
        onToggleLanguage={vi.fn()}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
      >
        <main id="main-content">Content</main>
      </StitchShell>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Account menu/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: t.tabSettings }));
    expect(onSelectTab).toHaveBeenCalledWith('settings');

    fireEvent.click(screen.getByRole('button', { name: /Account menu/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: t.signOut }));
    expect(onSignOut).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: t.notMedicalAdviceLink }));
    expect(onSelectTab).toHaveBeenCalledWith('settings');
  });

  it('maps every AQI category and alternative category cleanly', () => {
    expect(getAqiBannerStyle('good').shortLabel).toBe('Good');
    expect(getAqiBannerStyle('moderate').shortLabel).toBe('Moderate');
    expect(getAqiBannerStyle('sensitive').shortLabel).toBe('Sensitive');
    expect(getAqiBannerStyle('unhealthy').shortLabel).toBe('Unhealthy');
    expect(getAqiBannerStyle('very_unhealthy').shortLabel).toBe('Very unhealthy');
    expect(getAqiBannerStyle('severe').shortLabel).toBe('Severe');

    expect(getAlternativeIcon('transport')).toBe('directions_subway');
    expect(getAlternativeIcon('waste')).toBe('compost');
    expect(getAlternativeIcon('cooking_energy')).toBe('kitchen');
    expect(getAlternativeIcon('community')).toBe('groups');
  });
});
