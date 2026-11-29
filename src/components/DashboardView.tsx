import { useMemo } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../shared/utils/aqiCategories';
import { AqiHeroCard } from './dashboard/AqiHeroCard';
import { DailyPlanSection } from './dashboard/DailyPlanSection';
import {
  DashboardErrorState,
  DashboardLoadingState,
  SafetyEscalationBanner,
} from './dashboard/DashboardStates';
import { ForecastStrip } from './dashboard/ForecastStrip';
import { PollutantsGrid } from './dashboard/PollutantsGrid';
import { SustainableAlternativesSection } from './dashboard/SustainableAlternativesSection';
import type { RecommendationDetailItem } from './RecommendationDetailView';
import { GoogleChatPanel } from './GoogleChatPanel';

export interface DashboardViewProps {
  profile: HouseholdProfile;
  aqi: AirQualitySnapshot | null;
  plan: PersonalizedDailyPlan | null;
  loading: boolean;
  error: string | null;
  user: User | null;
  cloudStatus: string | null;
  completedIds: Record<string, boolean>;
  t: Translations;
  onRetry: () => void;
  onOpenOnboarding: () => void;
  onOpenHacks: () => void;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onSavePlan: () => void;
  onSignIn?: () => void;
  onSignInGuest?: () => void;
}

/**
 * Today / Dashboard screen in public-health editorial order:
 * AQI hero -> one-line "What to do now" with impact -> Today's plan ->
 * Lower-emission alternatives -> Hourly forecast -> Pollutants -> Sources & safety.
 */
export function DashboardView({
  profile,
  aqi,
  plan,
  loading,
  error,
  user,
  cloudStatus,
  completedIds,
  t,
  onRetry,
  onOpenOnboarding,
  onOpenHacks,
  onSelectDetail,
  onSavePlan,
}: DashboardViewProps) {
  const activeSignals = useMemo(
    () =>
      [
        `${profile.household.householdSize} members`,
        profile.household.hasChildren ? 'Kids' : '',
        profile.household.hasElderly ? 'Elderly' : '',
        profile.household.hasRespiratorySensitivity ? 'Asthma care' : '',
        profile.ownsAirPurifier ? 'HEPA purifier' : 'No purifier',
      ].filter(Boolean),
    [profile],
  );

  if (loading && !aqi) {
    return (
      <DashboardLoadingState locality={profile.location.locality} city={profile.location.city} />
    );
  }

  if (error && !aqi) {
    return <DashboardErrorState error={error} onRetry={onRetry} onOpenHacks={onOpenHacks} />;
  }

  const locationLabel = `${profile.location.locality}, ${profile.location.city}`;
  const firstRoutine = plan?.routines[0];
  const localizedFallback = aqi ? getLocalizedAqiText(aqi.category, profile.language) : null;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 flex flex-col gap-8 focus:outline-none"
    >
      {(aqi?.isFallback || plan?.isFallback) && (
        <div
          role="status"
          className="p-3 rounded-[12px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem]"
        >
          {t.offlineBanner}
        </div>
      )}

      {error && aqi && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 p-3 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-[0.875rem]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {aqi && (
        <AqiHeroCard
          aqi={aqi}
          plan={plan}
          language={profile.language}
          locationLabel={locationLabel}
          t={t}
        />
      )}

      {/* One-line "What to do now" with its impact */}
      {(firstRoutine || localizedFallback) && (
        <section
          aria-labelledby="what-now-heading"
          className="px-4 py-3 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex-1 min-w-0">
            <h2
              id="what-now-heading"
              className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {t.whatToDoNowLabel}
            </h2>
            <p className="font-body text-[1rem] text-light-on-surface dark:text-dark-on-surface">
              {firstRoutine ? firstRoutine.title : localizedFallback?.guidance}
              {firstRoutine && (
                <span className="font-medium text-light-primary dark:text-dark-primary tabular-nums">
                  {' '}
                  — {firstRoutine.impact.estimatedEffect}
                </span>
              )}
            </p>
          </div>
          {firstRoutine && (
            <button
              type="button"
              onClick={() =>
                onSelectDetail({
                  id: `routine-${firstRoutine.period}`,
                  badgeText: `${firstRoutine.period} routine`,
                  badgeIcon: 'schedule',
                  title: firstRoutine.title,
                  description: firstRoutine.action,
                  extraNote: `Commute guidance: ${firstRoutine.commuteGuidance}`,
                  costLabel: 'Daily routine',
                  timingOrDifficulty: firstRoutine.period,
                  impact: firstRoutine.impact,
                  returnTab: 'dashboard',
                })
              }
              className="min-h-[44px] px-3 rounded-[8px] font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              Details
            </button>
          )}
        </section>
      )}

      {loading && !plan && (
        <section
          aria-busy="true"
          aria-live="polite"
          className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Generating daily plan…
          </p>
        </section>
      )}

      {plan && (
        <>
          <DailyPlanSection
            plan={plan}
            cloudStatus={cloudStatus}
            completedIds={completedIds}
            t={t}
            onSelectDetail={onSelectDetail}
            onSavePlan={onSavePlan}
          />
          <SustainableAlternativesSection
            alternatives={plan.sustainableAlternatives}
            t={t}
            onSelectDetail={onSelectDetail}
          />
        </>
      )}

      {aqi && (
        <>
          <ForecastStrip forecast={aqi.forecast} t={t} />
          <PollutantsGrid pollutants={aqi.pollutants} t={t} />
          <GoogleChatPanel aqi={aqi} plan={plan} user={user} />
        </>
      )}

      {/* Sources & household context */}
      <section aria-labelledby="sources-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="sources-heading"
            className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
          >
            {t.sourcesTitle}
          </h2>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="min-h-[44px] px-3 rounded-[8px] font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            Edit household
          </button>
        </div>
        <div className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1">
          {aqi && <p>Air quality source: {aqi.source}</p>}
          <p>
            Household profile: {locationLabel} · {activeSignals.join(' · ')}
          </p>
        </div>
        <SafetyEscalationBanner
          t={t}
          customEscalationText={plan?.safetyNotice.severeSymptomEscalation}
        />
      </section>
    </main>
  );
}
