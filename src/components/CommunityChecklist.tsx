import { useEffect } from 'react';
import type { User } from 'firebase/auth';
import { useCommunityChecklistState } from '../hooks/useCommunityChecklistState';
import type { Translations } from '../i18n/translations';
import type {
  CommunityChecklist as CommunityChecklistData,
  CommunitySetting,
} from '../shared/schemas/community.schema';
import { ChecklistItemList } from './community/ChecklistItemList';
import { CommunityChecklistHeader } from './community/CommunityChecklistHeader';
import { CommunityChecklistSummaryCard } from './community/CommunityChecklistSummaryCard';

interface CommunityChecklistProps {
  checklist: CommunityChecklistData | null;
  setting: CommunitySetting;
  loading: boolean;
  t: Translations;
  user: User | null;
  onSwitchSetting: (setting: CommunitySetting) => void;
  onPublishCloud: () => Promise<string | null>;
  onSignInGuest?: () => void;
  onEnsureChecklist?: () => void;
}

/**
 * Editorial Community Checklist screen for Apartment Society / RWA and School Campus.
 */
export function CommunityChecklist({
  checklist,
  setting,
  loading,
  t,
  onSwitchSetting,
  onPublishCloud,
  onEnsureChecklist,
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

  useEffect(() => {
    if (!checklist && !loading) {
      onEnsureChecklist?.();
    }
  }, [checklist, loading, onEnsureChecklist]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 pb-28 flex flex-col gap-6 focus:outline-none"
    >
      <CommunityChecklistHeader
        setting={setting}
        t={t}
        onSwitchSetting={onSwitchSetting}
      />

      {checklist && (
        <CommunityChecklistSummaryCard
          checklist={checklist}
          activeCount={activeCount}
          totalCount={items.length}
          publishedId={publishedId}
          t={t}
          onPublish={() => void handlePublish()}
          onCopy={() => void handleCopy()}
        />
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
