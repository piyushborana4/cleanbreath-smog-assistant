import type { User } from 'firebase/auth';
import type { FontSizeOption } from '../hooks/useAppShellState';
import type { Translations } from '../i18n/translations';
import type { SavedPlanRecord } from '../services/firebase';
import type { Language } from '../shared/schemas/profile.schema';
import { AccountSettingsSection } from './settings/AccountSettingsSection';
import { DisplaySettingsSection } from './settings/DisplaySettingsSection';
import { PrivacyAboutSection } from './settings/PrivacyAboutSection';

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
 * Editorial Settings & Accessibility view composing display, account, privacy, and medical notice sections.
 */
export function SettingsView(props: SettingsViewProps) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex-1 px-4 py-6 pb-28 flex flex-col gap-6 focus:outline-none"
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
          {props.t.settingsTitle}
        </h1>
        <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {props.t.settingsSub}
        </p>
      </div>

      <DisplaySettingsSection
        language={props.language}
        theme={props.theme}
        fontSize={props.fontSize}
        reduceMotion={props.reduceMotion}
        t={props.t}
        onSetLanguage={props.onSetLanguage}
        onSetFontSize={props.onSetFontSize}
        onToggleTheme={props.onToggleTheme}
        onToggleReduceMotion={props.onToggleReduceMotion}
      />

      <AccountSettingsSection
        user={props.user}
        savedPlans={props.savedPlans}
        cloudStatus={props.cloudStatus}
        t={props.t}
        onSignIn={props.onSignIn}
        onSignInGuest={props.onSignInGuest}
        onSignOut={props.onSignOut}
        onDeletePlan={props.onDeletePlan}
      />

      <PrivacyAboutSection t={props.t} onClearData={props.onClearData} />
    </main>
  );
}
