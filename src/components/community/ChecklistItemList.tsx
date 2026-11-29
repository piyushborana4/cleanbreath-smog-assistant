import type { Translations } from '../../i18n/translations';
import type { CommunityChecklistItem } from '../../shared/schemas/community.schema';
import { ImpactExplainer } from '../ImpactExplainer';

interface ChecklistItemListProps {
  items: CommunityChecklistItem[];
  checkedIds: Record<string, boolean>;
  t: Translations;
  onToggle: (id: string) => void;
}

/**
 * Interactive hairline-divided list of neighbourhood or school community actions.
 */
export function ChecklistItemList({ items, checkedIds, t, onToggle }: ChecklistItemListProps) {
  return (
    <section
      aria-label="Neighbourhood checklist items"
      className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
    >
      {items.map((item) => (
        <label
          key={item.id}
          className="min-h-[44px] p-4 sm:p-5 flex items-start gap-3 cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <input
            type="checkbox"
            checked={Boolean(checkedIds[item.id])}
            onChange={() => { onToggle(item.id); }}
            className="mt-1 w-5 h-5 rounded-[4px] accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          />
          <div className="flex-1 min-w-0">
            <p className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary">
              {item.audience} · {item.frequency}
            </p>
            <p className="font-title font-semibold text-[1rem] text-light-on-surface dark:text-dark-on-surface mt-0.5">
              {item.action}
            </p>
            <ImpactExplainer impact={item.impact} t={t} />
          </div>
        </label>
      ))}
    </section>
  );
}
