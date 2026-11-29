import type { User } from 'firebase/auth';
import type { Translations } from '../../i18n/translations';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';
import { GoogleChatPanel } from '../GoogleChatPanel';
import type { RecommendationDetailItem } from '../RecommendationDetailView';
import { AqiHeroCard } from './AqiHeroCard';
import { DailyPlanSection } from './DailyPlanSection';
import { ForecastStrip } from './ForecastStrip';
import { PollutantsGrid } from './PollutantsGrid';
import { SourcesContextSection } from './SourcesContextSection';
import { SustainableAlternativesSection } from './SustainableAlternativesSection';
import { WhatToDoNowBanner } from './WhatToDoNowBanner';

interface DashboardContentProps {
  profile: HouseholdProfile;
  aqi: AirQualitySnapshot | null;
  plan: PersonalizedDailyPlan | null;
  locationLabel: string;
  activeSignals: string[];
  cloudStatus: string | null;
  completedIds: Record<string, boolean>;
  t: Translations;
  user: User | null;
  fallbackGuidance?: string;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onSavePlan: () => void;
  onOpenOnboarding: () => void;
}

/**
 * Editorial content blocks for the main dashboard body.
 */
export function DashboardContent({
  profile,
  aqi,
  plan,
  locationLabel,
  activeSignals,
  cloudStatus,
  completedIds,
  t,
  user,
  fallbackGuidance,
  onSelectDetail,
  onSavePlan,
  onOpenOnboarding,
}: DashboardContentProps) {
  const firstRoutine = plan?.routines[0];

  return (
    <>
      {aqi && <AqiHeroCard aqi={aqi} plan={plan} language={profile.language} locationLabel={locationLabel} t={t} />}
      <WhatToDoNowBanner firstRoutine={firstRoutine} fallbackGuidance={fallbackGuidance} t={t} onSelectDetail={onSelectDetail} />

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

      <SourcesContextSection
        sourceLabel={aqi?.source}
        locationLabel={locationLabel}
        activeSignals={activeSignals}
        escalationText={plan?.safetyNotice.severeSymptomEscalation}
        t={t}
        onOpenOnboarding={onOpenOnboarding}
      />
    </>
  );
}
