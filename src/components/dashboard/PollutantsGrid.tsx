import type { Translations } from '../../i18n/translations';
import type { AirQualitySnapshot } from '../../shared/schemas/aqi.schema';
import { PollutantCell, type PollutantItem } from './PollutantCell';

interface PollutantsGridProps {
  pollutants: AirQualitySnapshot['pollutants'];
  t: Translations;
}

/**
 * Clean 2x2 pollutant table displaying pollutant name, value, unit, and context.
 */
export function PollutantsGrid({ pollutants, t }: PollutantsGridProps) {
  const items: PollutantItem[] = [
    { name: 'PM2.5', value: Math.round(pollutants.pm25), unit: 'µg/m³', context: 'Fine particles' },
    { name: 'PM10', value: Math.round(pollutants.pm10), unit: 'µg/m³', context: 'Coarse dust' },
    { name: 'NO2', value: Math.round(pollutants.no2), unit: 'µg/m³', context: 'Traffic gas' },
    { name: 'O3', value: Math.round(pollutants.o3), unit: 'µg/m³', context: 'Ozone' },
  ];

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
            <PollutantCell key={item.name} item={item} idx={idx} />
          ))}
        </ul>
      </div>
    </section>
  );
}
