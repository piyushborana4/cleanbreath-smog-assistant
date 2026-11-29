import type { Translations } from '../../i18n/translations';
import { SafetyEscalationBanner } from './DashboardStates';

interface SourcesContextSectionProps {
  sourceLabel: string | undefined;
  locationLabel: string;
  activeSignals: string[];
  escalationText: string | undefined;
  t: Translations;
  onOpenOnboarding: () => void;
}

/**
 * Editorial footer section displaying AQI data provenance, active household signals,
 * profile edit shortcut, and severe symptom medical escalation guidance.
 */
export function SourcesContextSection({
  sourceLabel,
  locationLabel,
  activeSignals,
  escalationText,
  t,
  onOpenOnboarding,
}: SourcesContextSectionProps) {
  return (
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
        {sourceLabel && <p>Air quality source: {sourceLabel}</p>}
        <p>
          Household profile: {locationLabel} · {activeSignals.join(' · ')}
        </p>
      </div>
      <SafetyEscalationBanner
        t={t}
        {...(escalationText === undefined ? {} : { customEscalationText: escalationText })}
      />
    </section>
  );
}
