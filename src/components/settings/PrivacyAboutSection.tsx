import { useState } from 'react';
import type { Translations } from '../../i18n/translations';
import { TIMEOUTS_MS } from '../../shared/constants';
import { AboutDisclaimerCard } from './AboutDisclaimerCard';

interface PrivacyAboutSectionProps {
  t: Translations;
  onClearData: () => void;
}

/**
 * Local storage clear control and medical safety disclaimer section.
 */
export function PrivacyAboutSection({ t, onClearData }: PrivacyAboutSectionProps) {
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    onClearData();
    setCleared(true);
    window.setTimeout(() => { setCleared(false); }, TIMEOUTS_MS.UI_FEEDBACK);
  };

  return (
    <>
      <section
        aria-labelledby="privacy-heading"
        className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
      >
        <h2 id="privacy-heading" className="font-title font-semibold text-[1.0625rem]">
          {t.privacyHeading}
        </h2>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.privacyBody}
        </p>
        <button
          type="button"
          onClick={handleClear}
          className="self-start min-h-[44px] px-4 rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error"
        >
          {t.clearDataBtn}
        </button>
        {cleared && (
          <p
            role="status"
            className="font-label text-[0.875rem] font-medium text-light-primary dark:text-dark-primary"
          >
            {t.clearedNotice}
          </p>
        )}
      </section>

      <AboutDisclaimerCard t={t} />
    </>
  );
}
