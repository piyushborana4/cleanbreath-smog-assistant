import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppContent } from './components/AppContent';
import { AppModalViews } from './components/AppModalViews';
import { ErrorBoundary } from './components/ErrorBoundary';
import { QuotaBanner } from './components/QuotaBanner';
import type { RecommendationDetailItem } from './components/RecommendationDetailView';
import type { AppTab } from './components/StitchShell';
import { useAppShellState } from './hooks/useAppShellState';
import { DEFAULT_PROFILE, useCleanBreath } from './hooks/useCleanBreath';
import { getTranslations } from './i18n/translations';
import { STORAGE_KEYS } from './shared/constants';
import type { Language } from './shared/schemas/profile.schema';

/**
 * CleanBreath root application shell with editorial public-health layout.
 */
export default function App() {
  const data = useCleanBreath();
  const [selectedDetail, setSelectedDetail] = useState<RecommendationDetailItem | null>(null);
  const shell = useAppShellState(data.profile.language, selectedDetail?.id);
  const t = getTranslations(data.profile.language);

  const handleSetLanguage = (nextLang: Language) => {
    if (data.profile.language !== nextLang) data.toggleLanguage();
  };

  const handleClearData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.PROFILE);
      window.localStorage.removeItem(STORAGE_KEYS.THEME);
      window.localStorage.removeItem(STORAGE_KEYS.COMPLETED_ACTIONS);
    } catch {
      // Ignore storage errors
    }
    shell.resetShellPreferences();
    data.setProfile(DEFAULT_PROFILE);
    void data.refreshAqiAndPlan(DEFAULT_PROFILE);
  };

  const openAboutDisclaimer = () => {
    shell.setView('settings');
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        document.getElementById('about-disclaimer')?.scrollIntoView({ behavior: 'auto' });
      }, 60);
    });
  };

  const activeTab: AppTab =
    shell.view === 'detail'
      ? (selectedDetail?.returnTab ?? 'dashboard')
      : shell.view === 'onboarding'
        ? 'dashboard'
        : shell.view;

  return (
    <MotionConfig reducedMotion={shell.reduceMotion ? 'always' : 'user'}>
      <ErrorBoundary>
        <div id="top" className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body text-[1rem] leading-[1.55] antialiased">
          <a href="#main-content" className="skip-link">{t.skipToContent}</a>
          <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {shell.routeAnnouncement}
          </div>
          <QuotaBanner visible={shell.quotaExceeded} />

          {shell.view === 'onboarding' || (shell.view === 'detail' && selectedDetail) ? (
            <AppModalViews
              shell={shell}
              data={data}
              selectedDetail={selectedDetail}
              t={t}
              openAboutDisclaimer={openAboutDisclaimer}
            />
          ) : (
            <AppContent
              data={data}
              view={shell.view}
              activeTab={activeTab}
              selectedDetail={selectedDetail}
              completedIds={shell.completedIds}
              theme={shell.theme}
              fontSize={shell.fontSize}
              reduceMotion={shell.reduceMotion}
              t={t}
              onSelectView={shell.setView}
              onSelectDetail={(item) => {
                setSelectedDetail(item);
                shell.setView('detail');
              }}
              onToggleTheme={shell.toggleTheme}
              onSetFontSize={shell.setFontSize}
              onToggleReduceMotion={shell.setReduceMotion}
              onSetLanguage={handleSetLanguage}
              onClearData={handleClearData}
              onOpenDisclaimer={openAboutDisclaimer}
            />
          )}
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}
