import type { Translations } from '../../i18n/translations';
import type { AppTab } from '../StitchShell';

interface StitchFooterProps {
  hideBottomNav?: boolean;
  t: Translations;
  onSelectTab: (tab: AppTab) => void;
  onOpenDisclaimer?: () => void;
}

/**
 * Editorial footer disclaimer with legal/medical disclaimer link.
 */
export function StitchFooter({
  hideBottomNav = false,
  t,
  onSelectTab,
  onOpenDisclaimer,
}: StitchFooterProps) {
  return (
    <footer
      className={`border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-4 ${
        hideBottomNav ? 'pb-6' : 'pb-20'
      } flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant`}
    >
      <span>{t.disclaimerBar}</span>
      <button
        type="button"
        onClick={() => {
          if (onOpenDisclaimer) {
            onOpenDisclaimer();
          } else {
            onSelectTab('settings');
          }
        }}
        className="min-h-[44px] inline-flex items-center font-medium text-light-primary dark:text-dark-primary underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background rounded-[6px] whitespace-nowrap"
      >
        {t.notMedicalAdviceLink}
      </button>
    </footer>
  );
}
