import { useMemo } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../shared/utils/aqiCategories';
import { DashboardBanners } from './dashboard/DashboardBanners';
import { DashboardContent } from './dashboard/DashboardContent';
import { DashboardErrorState, DashboardLoadingState } from './dashboard/DashboardStates';
import type { RecommendationDetailItem } from './RecommendationDetailView';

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
 * Today / Dashboard screen in public-health editorial order.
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
    return <DashboardLoadingState locality={profile.location.locality} city={profile.location.city} />;
  }
  if (error && !aqi) {
    return <DashboardErrorState error={error} onRetry={onRetry} onOpenHacks={onOpenHacks} />;
  }

  const locationLabel = `${profile.location.locality}, ${profile.location.city}`;
  const localizedFallback = aqi ? getLocalizedAqiText(aqi.category, profile.language) : null;
  const isFallback = (aqi?.isFallback ?? false) || (plan?.isFallback ?? false);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 flex flex-col gap-8 focus:outline-none"
    >
      <DashboardBanners
        isFallback={isFallback}
        error={error}
        loadingPlan={loading && !plan}
        t={t}
        onRetry={onRetry}
      />
      <DashboardContent
        profile={profile}
        aqi={aqi}
        plan={plan}
        locationLabel={locationLabel}
        activeSignals={activeSignals}
        cloudStatus={cloudStatus}
        completedIds={completedIds}
        t={t}
        user={user}
        fallbackGuidance={localizedFallback?.guidance}
        onSelectDetail={onSelectDetail}
        onSavePlan={onSavePlan}
        onOpenOnboarding={onOpenOnboarding}
      />
    </main>
  );
}
