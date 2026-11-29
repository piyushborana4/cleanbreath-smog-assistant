import type { Translations } from '../../i18n/translations';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../../shared/schemas/plan.schema';
import type { Language } from '../../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../../shared/utils/aqiCategories';
import { AqiGauge } from '../AqiGauge';
import { getAqiBannerStyle } from './dashboardMeta';

interface AqiHeroCardProps {
  aqi: AirQualitySnapshot;
  plan: PersonalizedDailyPlan | null;
  language: Language;
  locationLabel: string;
  t: Translations;
}

function formatUpdatedAgo(fetchedAt: string): string {
  const ts = Date.parse(fetchedAt);
  if (Number.isNaN(ts)) return 'Updated recently';
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60_000));
  if (diffMin < 1) return 'Updated just now';
  if (diffMin < 60) return `Updated ${diffMin} min ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `Updated ${diffHr} hr ago`;
  return `Updated ${new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

/**
 * Editorial AQI hero card: location, relative update time, 3.5rem tabular AQI reading,
 * AQI-severity category badge with meaningful status icon, and semi-circular D3 gauge.
 */
export function AqiHeroCard({ aqi, plan, language, locationLabel, t }: AqiHeroCardProps) {
  const localized = getLocalizedAqiText(aqi.category, language);
  const heroStyle = getAqiBannerStyle(aqi.category);
  const updatedText = formatUpdatedAgo(aqi.fetchedAt);

  return (
    <section
      aria-labelledby="aqi-heading"
      className="p-6 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface flex flex-col gap-4"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex-1 min-w-0 flex flex-col gap-3">
          <div>
            <h1
              id="aqi-heading"
              className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              {t.outdoorAqiLabel} in {locationLabel}
            </h1>
            <p className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {updatedText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display font-semibold text-[3.5rem] leading-[1.05] tracking-[-0.02em] tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {aqi.aqi}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] font-label text-[0.875rem] font-medium ${heroStyle.badgeClasses}`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {heroStyle.iconName}
              </span>
              <span>{localized.label}</span>
            </span>
          </div>

          <p className="font-body text-[1rem] leading-[1.55] text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {plan ? plan.personalizationSummary : localized.guidance}
          </p>
        </div>

        <AqiGauge
          aqi={aqi.aqi}
          category={aqi.category}
          categoryLabel={localized.label}
          language={language}
        />
      </div>
    </section>
  );
}
