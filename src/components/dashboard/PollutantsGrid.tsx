import type { Translations } from '../../i18n/translations';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';

interface PollutantsGridProps {
  pollutants: AirQualitySnapshot['pollutants'];
  t: Translations;
}

/**
 * Clean 2x2 pollutant table displaying pollutant name, value, unit, and one-word context.
 */
export function PollutantsGrid({ pollutants, t }: PollutantsGridProps) {
  const items = [
    {
      name: 'PM2.5',
      value: Math.round(pollutants.pm25),
      unit: 'µg/m³',
      context: 'Fine particles',
    },
    {
      name: 'PM10',
      value: Math.round(pollutants.pm10),
      unit: 'µg/m³',
      context: 'Coarse dust',
    },
    {
      name: 'NO2',
      value: Math.round(pollutants.no2),
      unit: 'µg/m³',
      context: 'Traffic gas',
    },
    {
      name: 'O3',
      value: Math.round(pollutants.o3),
      unit: 'µg/m³',
      context: 'Ozone',
    },
  ] as const;

  return (
    <section aria-labelledby="pollutants-heading" className="flex flex-col gap-3">
      <h2
        id="pollutants-heading"
        className="font-headline font-semibold text-[1.25rem] leading-[1.35] text-light-on-surface dark:text-dark-on-surface"
      >
        {t.keyPollutants}
      </h2>

      <div className="rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface overflow-hidden">
        <ul
          aria-label="Pollutant measurements"
          className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 list-none p-0 m-0"
        >
          {items.map((item, idx) => (
            <li
              key={item.name}
              className={`px-4 py-3 flex items-baseline justify-between gap-4 border-light-outline-variant dark:border-dark-outline-variant ${
                idx < 2 ? 'sm:border-b' : ''
              } ${idx % 2 === 0 ? 'sm:border-r' : ''}`}
            >
              <div className="flex flex-col">
                <span className="font-label text-[0.875rem] font-medium text-light-on-surface dark:text-dark-on-surface">
                  {item.name}
                </span>
                <span className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.context}
                </span>
              </div>
              <span className="font-headline font-semibold text-[1.0625rem] tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {item.value}{' '}
                <span className="font-body font-normal text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.unit}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
