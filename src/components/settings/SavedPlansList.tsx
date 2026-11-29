import type { SavedPlanRecord } from '../../services/firebase';

interface SavedPlansListProps {
  savedPlans: SavedPlanRecord[];
  onDeletePlan: (planId: string) => void;
}

/**
 * List of user-saved personalized smog action plans stored in Cloud Firestore.
 */
export function SavedPlansList({ savedPlans, onDeletePlan }: SavedPlansListProps) {
  if (savedPlans.length === 0) return null;

  return (
    <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
      {savedPlans.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p className="font-title font-semibold text-[1rem] tabular-nums">
              {item.locationLabel} · AQI {item.aqi}
            </p>
            <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {item.personalizationSummary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => { onDeletePlan(item.id); }}
            aria-label={`Remove saved plan for ${item.locationLabel}`}
            className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
