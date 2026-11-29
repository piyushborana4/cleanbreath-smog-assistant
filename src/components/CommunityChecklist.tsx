import type { User } from 'firebase/auth';
import { useCommunityChecklistState } from '../hooks/useCommunityChecklistState';
import type { Translations } from '../i18n/translations';
import type {
  CommunityChecklist as CommunityChecklistData,
  CommunitySetting,
} from '../shared/schemas/community.schema';
import { ChecklistItemList } from './community/ChecklistItemList';

interface CommunityChecklistProps {
  checklist: CommunityChecklistData | null;
  setting: CommunitySetting;
  loading: boolean;
  t: Translations;
  user: User | null;
  onSwitchSetting: (setting: CommunitySetting) => void;
  onPublishCloud: () => Promise<string | null>;
  onSignInGuest?: () => void;
}

const segmentBtn = (active: boolean) =>
  `min-h-[44px] px-4 py-2 text-[0.875rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
    active
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
  }`;

/**
 * Editorial Community Checklist screen for Apartment Society / RWA and School Campus
 * with segmented mode toggle, silent auth on save, shareable summary, and hairline list rows.
 */
export function CommunityChecklist({
  checklist,
  setting,
  loading,
  t,
  onSwitchSetting,
  onPublishCloud,
}: CommunityChecklistProps) {
  const {
    items,
    checkedIds,
    activeCount,
    copied,
    publishedId,
    handleToggle,
    handleCopy,
    handlePublish,
  } = useCommunityChecklistState(checklist, onPublishCloud);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 pb-28 flex flex-col gap-6 focus:outline-none"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
          {t.communityTitle}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.communitySub}
        </p>
      </div>

      <div
        className="inline-grid grid-cols-2 self-start w-full sm:w-auto rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
        role="group"
        aria-label="Community checklist setting"
      >
        <button
          type="button"
          aria-pressed={setting === 'apartment_society'}
          onClick={() => { onSwitchSetting('apartment_society'); }}
          className={segmentBtn(setting === 'apartment_society')}
        >
          {t.societyOption}
        </button>
        <button
          type="button"
          aria-pressed={setting === 'school'}
          onClick={() => { onSwitchSetting('school'); }}
          className={segmentBtn(setting === 'school')}
        >
          {t.schoolOption}
        </button>
      </div>

      {checklist && (
        <section className="p-4 sm:p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-title font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {activeCount} of {items.length} actions active
            </p>
            <p className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {checklist.locality} · AQI {checklist.aqi}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePublish()}
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium shrink-0 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
            >
              {publishedId ? t.savedSuccess : t.savePlanCloud}
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
            >
              {t.shareBtn}
            </button>
          </div>
        </section>
      )}

      {copied && (
        <div
          role="status"
          className="p-3 rounded-[8px] bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium"
        >
          {t.copiedNotice}
        </div>
      )}

      {loading && (
        <p
          aria-live="polite"
          className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          Updating community checklist…
        </p>
      )}

      {checklist && (
        <ChecklistItemList
          items={items}
          checkedIds={checkedIds}
          t={t}
          onToggle={handleToggle}
        />
      )}
    </main>
  );
}
