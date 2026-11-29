import type { Translations } from '../../i18n/translations';
import type { Language } from '../../shared/schemas/profile.schema';
import type { FontSizeOption } from '../../hooks/useAppShellState';
import { ReduceMotionRow } from './ReduceMotionRow';

interface DisplaySettingsSectionProps {
  language: Language;
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  t: Translations;
  onSetLanguage: (lang: Language) => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleTheme: () => void;
  onToggleReduceMotion: (next: boolean) => void;
}

function getSegmentBtnClass(active: boolean): string {
  return `min-h-[44px] px-3 py-2 text-[0.875rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
    active
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
  }`;
}

/**
 * Language, font size, theme, and reduced-motion settings cards.
 */
export function DisplaySettingsSection({
  language,
  theme,
  fontSize,
  reduceMotion,
  t,
  onSetLanguage,
  onSetFontSize,
  onToggleTheme,
  onToggleReduceMotion,
}: DisplaySettingsSectionProps) {
  return (
    <>
      <section
        aria-labelledby="lang-heading"
        className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
      >
        <h2 id="lang-heading" className="font-title font-semibold text-[1.0625rem]">
          {t.languageHeading}
        </h2>
        <div
          className="grid grid-cols-2 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
          role="group"
          aria-label="Choose app language"
        >
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => { onSetLanguage('en'); }}
            className={getSegmentBtnClass(language === 'en')}
          >
            English
          </button>
          <button
            type="button"
            aria-pressed={language === 'hi'}
            onClick={() => { onSetLanguage('hi'); }}
            className={getSegmentBtnClass(language === 'hi')}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </section>

      <section
        aria-labelledby="display-heading"
        className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-5"
      >
        <h2 id="display-heading" className="font-title font-semibold text-[1.0625rem]">
          {t.displayHeading}
        </h2>

        <div className="flex flex-col gap-2">
          <span className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.textSizeLabel}
          </span>
          <div
            className="grid grid-cols-4 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
            role="group"
            aria-label="Text size"
          >
            {(['14px', '16px', '18px', '20px'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={fontSize === sz}
                onClick={() => {
                  onSetFontSize(sz);
                }}
                className={`${getSegmentBtnClass(fontSize === sz)} tabular-nums`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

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
              onClick={() => {
                if (theme !== 'light') onToggleTheme();
              }}
              className={getSegmentBtnClass(theme === 'light')}
            >
              Light
            </button>
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => {
                if (theme !== 'dark') onToggleTheme();
              }}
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
    </>
  );
}
