import type { Translations } from '../../i18n/translations';
import type { ForecastPoint } from '../../shared/schemas/aqi.schema';
import { getAqiBannerStyle } from './dashboardMeta';

interface ForecastStripProps {
  forecast: ForecastPoint[];
  t: Translations;
}

/**
 * Compact hourly AQI forecast grid colored strictly by each hour's actual AQI category,
 * labeled with the category word, and marking optimal windows with a "Best time" text label.
 */
export function ForecastStrip({ forecast, t }: ForecastStripProps) {
  if (forecast.length === 0) return null;

  return (
    <section aria-labelledby="forecast-heading" className="flex flex-col gap-3">
      <h2
        id="forecast-heading"
        className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
      >
        {t.forecast24h}
      </h2>

      <ul
        className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 list-none p-0 m-0"
        aria-label="Hourly AQI forecast"
      >
        {forecast.map((point) => {
          const bandStyle = getAqiBannerStyle(point.category);
          return (
            <li
              key={point.hourLabel}
              className={`p-3 rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1 ${bandStyle.badgeClasses}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-[0.8125rem] font-medium tabular-nums">
                  {point.hourLabel}
                </span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {bandStyle.iconName}
                </span>
              </div>
              <span className="font-headline font-semibold text-[1.25rem] leading-tight tabular-nums">
                {point.aqi}
              </span>
              <span className="font-label text-[0.8125rem] font-medium leading-tight">
                {bandStyle.shortLabel}
              </span>
              {point.isLowerPollutionWindow && (
                <span className="mt-0.5 inline-block self-start px-1.5 py-0.5 rounded-[6px] bg-light-surface/90 dark:bg-dark-surface/90 text-light-on-surface dark:text-dark-on-surface font-label text-[0.75rem] font-semibold">
                  Best time
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
