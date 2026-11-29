import type { Translations } from '../../i18n/translations';
import type { Language } from '../../shared/schemas/profile.schema';

interface LanguageSettingsCardProps {
  language: Language;
  t: Translations;
  onSetLanguage: (lang: Language) => void;
}

export function getSegmentBtnClass(active: boolean): string {
  return `min-h-[44px] px-3 py-2 text-[0.875rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
    active
      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
      : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
  }`;
}

/**
 * Settings card for choosing application language (English or Hindi).
 */
export function LanguageSettingsCard({ language, t, onSetLanguage }: LanguageSettingsCardProps) {
  return (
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
  );
}
