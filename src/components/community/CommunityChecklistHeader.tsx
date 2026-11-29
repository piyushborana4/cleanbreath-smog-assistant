import type { Translations } from '../../i18n/translations';
import type { CommunitySetting } from '../../shared/schemas/community.schema';

interface CommunityChecklistHeaderProps {
  setting: CommunitySetting;
  t: Translations;
  onSwitchSetting: (setting: CommunitySetting) => void;
}

export const segmentBtn = (active: boolean) =>
  `min-h-[44px] px-4 py-2 text-[0.875rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
    active
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
  }`;

/**
 * Editorial title, subtitle, and segmented setting switch (apartment society vs school).
 */
export function CommunityChecklistHeader({
  setting,
  t,
  onSwitchSetting,
}: CommunityChecklistHeaderProps) {
  return (
    <>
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
    </>
  );
}
