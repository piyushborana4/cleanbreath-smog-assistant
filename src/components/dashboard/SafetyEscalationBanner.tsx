import type { Translations } from '../../i18n/translations';

interface SafetyEscalationBannerProps {
  t: Translations;
  customEscalationText?: string;
}

/**
 * Quiet medical escalation notice rendered in the lower sources/safety section.
 */
export function SafetyEscalationBanner({ t, customEscalationText }: SafetyEscalationBannerProps) {
  return (
    <section
      aria-labelledby="escalation-heading"
      className="p-4 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3"
    >
      <span
        className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error shrink-0 mt-0.5"
        aria-hidden="true"
      >
        warning
      </span>
      <div className="flex flex-col gap-1">
        <h2
          id="escalation-heading"
          className="font-headline font-semibold text-[1.0625rem] leading-[1.4] text-light-on-surface dark:text-dark-on-surface"
        >
          {t.escalationTitle}
        </h2>
        <p className="font-body text-[0.875rem] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {customEscalationText ?? t.escalationBody}
        </p>
      </div>
    </section>
  );
}
