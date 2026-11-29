import type { Translations } from '../../i18n/translations';

interface ReduceMotionRowProps {
  reduceMotion: boolean;
  t: Translations;
  onToggleReduceMotion: (next: boolean) => void;
}

/**
 * Accessible switch row controlling reduced-motion preference in Settings.
 */
export function ReduceMotionRow({ reduceMotion, t, onToggleReduceMotion }: ReduceMotionRowProps) {
  return (
    <div className="min-h-[44px] flex items-center justify-between gap-4 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div id="reduce-motion-label" className="flex-1">
        <p className="font-title font-medium text-[1rem] text-light-on-surface dark:text-dark-on-surface">
          {t.reduceMotionTitle}
        </p>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.reduceMotionSub}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={reduceMotion}
        aria-labelledby="reduce-motion-label"
        onClick={() => {
          onToggleReduceMotion(!reduceMotion);
        }}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface ${
          reduceMotion
            ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary'
            : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest border-light-outline dark:border-dark-outline'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 transform rounded-full bg-light-surface dark:bg-dark-background transition-transform ${
            reduceMotion ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
