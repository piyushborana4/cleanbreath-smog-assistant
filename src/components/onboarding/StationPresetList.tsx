import type { StationPreset } from '../../hooks/useOnboardingWizard';
import type { HouseholdProfile } from '../../shared/schemas/profile.schema';

interface StationPresetListProps {
  presets: readonly StationPreset[];
  selectedLocation: HouseholdProfile['location'];
  onSelectStation: (preset: StationPreset) => void;
}

/**
 * Accessible radio group of nearby government air quality monitoring stations.
 */
export function StationPresetList({
  presets,
  selectedLocation,
  onSelectStation,
}: StationPresetListProps) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
      <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
        Nearby monitoring stations
      </legend>
      <div className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
        {presets.map((preset, index) => {
          const selected =
            selectedLocation.locality.toLowerCase() === preset.locality.toLowerCase() &&
            selectedLocation.city.toLowerCase() === preset.city.toLowerCase();
          const radioId = `station-preset-${String(index)}`;
          return (
            <div
              key={`${preset.locality}-${preset.city}`}
              className={`min-h-[44px] flex items-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container ${
                selected
                  ? 'bg-light-secondary-container/40 dark:bg-dark-secondary-container/40'
                  : ''
              }`}
            >
              <input
                id={radioId}
                type="radio"
                name="monitoring-station"
                checked={selected}
                onChange={() => { onSelectStation(preset); }}
                className="ml-4 w-5 h-5 accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              />
              <label htmlFor={radioId} className="flex-1 min-w-0 p-4 pl-3 cursor-pointer">
                <span className="block font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface">
                  {preset.locality}, {preset.city}
                </span>
                <span className="block font-body text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {preset.meta}
                </span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
