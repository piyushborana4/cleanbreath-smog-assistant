import type { ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';
import { BottomNavBar } from './shell/BottomNavBar';
import { StitchFooter } from './shell/StitchFooter';
import { StitchHeader } from './shell/StitchHeader';

export type AppTab = 'dashboard' | 'hacks' | 'chat' | 'community' | 'settings';

interface StitchShellProps {
  activeTab: AppTab;
  locationLabel: string;
  language: Language;
  theme: 'light' | 'dark';
  t: Translations;
  user?: User | null;
  onSelectTab: (tab: AppTab) => void;
  onOpenOnboarding: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
  onOpenDisclaimer?: () => void;
  children: ReactNode;
  hideBottomNav?: boolean;
}

/**
 * Shared CleanBreath application shell: quiet editorial header, content column, and bottom nav.
 */
export function StitchShell({
  activeTab,
  locationLabel,
  language,
  theme,
  t,
  user = null,
  onSelectTab,
  onOpenOnboarding,
  onToggleTheme,
  onToggleLanguage,
  onSignIn,
  onSignOut,
  onOpenDisclaimer,
  children,
  hideBottomNav = false,
}: StitchShellProps) {
  return (
    <div className="min-h-screen flex flex-col max-w-[720px] mx-auto">
      <StitchHeader
        locationLabel={locationLabel}
        language={language}
        theme={theme}
        t={t}
        user={user}
        onSelectTab={onSelectTab}
        onOpenOnboarding={onOpenOnboarding}
        onToggleTheme={onToggleTheme}
        onToggleLanguage={onToggleLanguage}
        {...(onSignIn ? { onSignIn } : {})}
        {...(onSignOut ? { onSignOut } : {})}
      />

      <div className="flex-1 flex flex-col">{children}</div>

      <StitchFooter
        hideBottomNav={hideBottomNav}
        t={t}
        onSelectTab={onSelectTab}
        onOpenDisclaimer={onOpenDisclaimer}
      />

      {!hideBottomNav && <BottomNavBar activeTab={activeTab} t={t} onSelectTab={onSelectTab} />}
    </div>
  );
}
