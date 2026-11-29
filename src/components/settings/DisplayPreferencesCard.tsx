import type { FontSizeOption } from '../../hooks/useAppShellState';
import type { Translations } from '../../i18n/translations';
import { getSegmentBtnClass } from './LanguageSettingsCard';
import { ReduceMotionRow } from './ReduceMotionRow';
import { TextSizeSelector } from './TextSizeSelector';

interface DisplayPreferencesCardProps {
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  t: Translations;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleTheme: () => void;
  onToggleReduceMotion: (next: boolean) => void;
}

/**
 * Settings card for text size, color theme, and reduced-motion preferences.
 */
export function DisplayPreferencesCard({
  theme,
  fontSize,
  reduceMotion,
  t,
  onSetFontSize,
  onToggleTheme,
  onToggleReduceMotion,
}: DisplayPreferencesCardProps) {
  return (
    <section
      aria-labelledby="display-heading"
      className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-5"
    >
      <h2 id="display-heading" className="font-title font-semibold text-[1.0625rem]">
        {t.displayHeading}
      </h2>

      <TextSizeSelector
        fontSize={fontSize}
        label={t.textSizeLabel}
        onSetFontSize={onSetFontSize}
      />

      <div className="flex flex-col gap-2">
        <span className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Color theme
        </span>
        <div
          className="grid grid-cols-2 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
          role="group"
          aria-label="Color theme"
        >
          <button
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => { if (theme !== 'light') onToggleTheme(); }}
            className={getSegmentBtnClass(theme === 'light')}
          >
            Light
          </button>
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => { if (theme !== 'dark') onToggleTheme(); }}
            className={getSegmentBtnClass(theme === 'dark')}
          >
            Dark
          </button>
        </div>
      </div>

      <ReduceMotionRow
        reduceMotion={reduceMotion}
        t={t}
        onToggleReduceMotion={onToggleReduceMotion}
      />
    </section>
  );
}
