import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { SavedPlanRecord } from '../services/firebase';
import type { Language } from '../shared/schemas/profile.schema';

export type FontSizeOption = '14px' | '16px' | '18px' | '20px';

interface SettingsViewProps {
  language: Language;
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  user: User | null;
  savedPlans: SavedPlanRecord[];
  cloudStatus: string | null;
  t: Translations;
  onSetLanguage: (lang: Language) => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleTheme: () => void;
  onToggleReduceMotion: (next: boolean) => void;
  onSignIn: () => void;
  onSignInGuest: () => void;
  onSignOut: () => void;
  onDeletePlan: (planId: string) => void;
  onClearData: () => void;
}

/**
 * Editorial Settings & Accessibility view managing EN/HI language, 14/16/18/20px text size,
 * light/dark theme, reduced motion switch, Firebase account & saved plans, privacy, and medical notice.
 */
export function SettingsView({
  language,
  theme,
  fontSize,
  reduceMotion,
  user,
  savedPlans,
  cloudStatus,
  t,
  onSetLanguage,
  onSetFontSize,
  onToggleTheme,
  onToggleReduceMotion,
  onSignIn,
  onSignInGuest,
  onSignOut,
  onDeletePlan,
  onClearData,
}: SettingsViewProps) {
  const [cleared, setCleared] = useState(false);

  const segmentBtn = (active: boolean) =>
    `min-h-[44px] px-3 py-2 text-[0.875rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
      active
        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
        : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
    }`;

  const handleClear = () => {
    onClearData();
    setCleared(true);
    window.setTimeout(() => setCleared(false), 3500);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 pb-28 flex flex-col gap-6 focus:outline-none"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
          {t.settingsTitle}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t.settingsSub}
        </p>
      </div>

      {/* Language (English / Hindi) */}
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
            onClick={() => onSetLanguage('en')}
            className={segmentBtn(language === 'en')}
          >
            English
          </button>
          <button
            type="button"
            aria-pressed={language === 'hi'}
            onClick={() => onSetLanguage('hi')}
            className={segmentBtn(language === 'hi')}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </section>

      {/* Display & Comfort */}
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
                onClick={() => onSetFontSize(sz)}
                className={`${segmentBtn(fontSize === sz)} tabular-nums`}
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
              onClick={() => theme !== 'light' && onToggleTheme()}
              className={segmentBtn(theme === 'light')}
            >
              Light
            </button>
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => theme !== 'dark' && onToggleTheme()}
              className={segmentBtn(theme === 'dark')}
            >
              Dark
            </button>
          </div>
        </div>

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
            onClick={() => onToggleReduceMotion(!reduceMotion)}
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
      </section>

      {/* Account & Saved Plans (Firebase) */}
      <section
        aria-labelledby="account-heading"
        className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[200px]">
            <h2 id="account-heading" className="font-title font-semibold text-[1.0625rem]">
              Account &amp; Saved Plans
            </h2>
            <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user
                ? user.isAnonymous
                  ? `${t.guestSessionLabel} — plans synced to Firestore.`
                  : `Signed in as ${user.displayName || user.email || 'CleanBreath Member'}`
                : 'Continue as a guest or sign in with Google to save daily plans and checklists.'}
            </p>
          </div>
          {user ? (
            <div className="flex flex-wrap items-center gap-2">
              {user.isAnonymous && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  {t.switchGoogle}
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                {t.signOut}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onSignInGuest}
                className="min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                {t.signInGuest}
              </button>
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                {t.signInGoogle}
              </button>
            </div>
          )}
        </div>

        {cloudStatus && cloudStatus !== 'saved' && (
          <p
            role="status"
            aria-live="polite"
            className="font-label text-[0.8125rem] text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {cloudStatus}
          </p>
        )}

        {user && savedPlans.length > 0 && (
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
            {savedPlans.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-title font-semibold text-[1rem] tabular-nums">
                    {item.locationLabel} · AQI {item.aqi}
                  </p>
                  <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.personalizationSummary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePlan(item.id)}
                  aria-label={`Remove saved plan for ${item.locationLabel}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Privacy & Data */}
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

      {/* About & Medical Disclaimer */}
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
    </main>
  );
}
