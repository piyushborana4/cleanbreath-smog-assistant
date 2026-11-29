import type { Translations } from '../../i18n/translations';

interface AboutDisclaimerCardProps {
  t: Translations;
}

/**
 * About CleanBreath and mandatory medical disclaimer card.
 */
export function AboutDisclaimerCard({ t }: AboutDisclaimerCardProps) {
  return (
    <section
      id="about-disclaimer"
      aria-labelledby="about-heading"
      className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
    >
      <h2 id="about-heading" className="font-title font-semibold text-[1.0625rem]">
        {t.aboutHeading}
      </h2>
      <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {t.disclaimerBar}
      </p>
      <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-2">
        <span
          className="material-symbols-outlined text-[18px] text-light-error dark:text-dark-error shrink-0 mt-0.5"
          aria-hidden="true"
        >
          warning
        </span>
        <p className="font-body text-[0.875rem] text-light-on-surface dark:text-dark-on-surface">
          <span className="font-semibold">{t.escalationTitle}: </span>
          {t.escalationBody}
        </p>
      </div>
    </section>
  );
}
