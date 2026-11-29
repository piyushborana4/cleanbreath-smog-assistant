import { Suspense, lazy } from 'react';
import type { useAppShellState } from '../hooks/useAppShellState';
import type { useCleanBreath } from '../hooks/useCleanBreath';
import type { Translations } from '../i18n/translations';
import type { RecommendationDetailItem } from './RecommendationDetailView';

const OnboardingWizard = lazy(async () => {
  const mod = await import('./OnboardingWizard');
  return { default: mod.OnboardingWizard };
});

const RecommendationDetailView = lazy(async () => {
  const mod = await import('./RecommendationDetailView');
  return { default: mod.RecommendationDetailView };
});

function ScreenFallback({ label }: { label: string }) {
  return (
    <main id="main-content" tabIndex={-1} aria-busy="true" className="flex-1 px-4 py-6 max-w-[720px] mx-auto">
      <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </p>
    </main>
  );
}

interface AppModalViewsProps {
  shell: ReturnType<typeof useAppShellState>;
  data: ReturnType<typeof useCleanBreath>;
  selectedDetail: RecommendationDetailItem | null;
  t: Translations;
  openAboutDisclaimer: () => void;
}

/**
 * Fullscreen overlay views for Onboarding and Recommendation Detail.
 */
export function AppModalViews({
  shell,
  data,
  selectedDetail,
  t,
  openAboutDisclaimer,
}: AppModalViewsProps) {
  if (shell.view === 'onboarding') {
    return (
      <Suspense fallback={<ScreenFallback label="Loading household setup…" />}>
        <OnboardingWizard
          profile={data.profile}
          theme={shell.theme}
          loading={data.loading}
          t={t}
          onChange={data.setProfile}
          onSubmit={(nextProfile) => {
            void data.refreshAqiAndPlan(nextProfile);
            shell.setView('dashboard');
          }}
          onSkip={() => { shell.setView('dashboard'); }}
          onToggleTheme={shell.toggleTheme}
        />
      </Suspense>
    );
  }

  if (shell.view === 'detail' && selectedDetail) {
    return (
      <Suspense fallback={<ScreenFallback label="Loading action details…" />}>
        <RecommendationDetailView
          item={selectedDetail}
          isDone={Boolean(shell.completedIds[selectedDetail.id])}
          theme={shell.theme}
          t={t}
          onToggleDone={shell.handleToggleDone}
          onBack={() => { shell.setView(selectedDetail.returnTab); }}
          onToggleTheme={shell.toggleTheme}
          onOpenDisclaimer={openAboutDisclaimer}
        />
      </Suspense>
    );
  }

  return null;
}
