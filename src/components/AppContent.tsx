import type { ActiveView, FontSizeOption } from '../hooks/useAppShellState';
import type { useCleanBreath } from '../hooks/useCleanBreath';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';
import { AppSecondaryTabs } from './AppSecondaryTabs';
import { DashboardView } from './DashboardView';
import type { RecommendationDetailItem } from './RecommendationDetailView';
import { StitchShell, type AppTab } from './StitchShell';

interface AppContentProps {
  data: ReturnType<typeof useCleanBreath>;
  view: ActiveView;
  activeTab: AppTab;
  selectedDetail: RecommendationDetailItem | null;
  completedIds: Record<string, boolean>;
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  t: Translations;
  onSelectView: (next: ActiveView) => void;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onToggleTheme: () => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleReduceMotion: (next: boolean) => void;
  onSetLanguage: (lang: Language) => void;
  onClearData: () => void;
  onOpenDisclaimer: () => void;
}

/**
 * Main application shell content router managing active tabs and shell navigation.
 */
export function AppContent({
  data,
  view,
  activeTab,
  completedIds,
  theme,
  fontSize,
  reduceMotion,
  t,
  onSelectView,
  onSelectDetail,
  onToggleTheme,
  onSetFontSize,
  onToggleReduceMotion,
  onSetLanguage,
  onClearData,
  onOpenDisclaimer,
}: AppContentProps) {
  const locationLabel = `${data.profile.location.locality}, ${data.profile.location.city}`;

  return (
    <StitchShell
      activeTab={activeTab}
      locationLabel={locationLabel}
      language={data.profile.language}
      theme={theme}
      t={t}
      user={data.user}
      onSelectTab={(tab) => { onSelectView(tab); }}
      onOpenOnboarding={() => { onSelectView('onboarding'); }}
      onToggleTheme={onToggleTheme}
      onToggleLanguage={data.toggleLanguage}
      onSignIn={() => void data.handleSignIn()}
      onSignOut={() => void data.handleSignOut()}
      onOpenDisclaimer={onOpenDisclaimer}
    >
      {view === 'dashboard' ? (
        <DashboardView
          profile={data.profile}
          aqi={data.aqi}
          plan={data.plan}
          loading={data.loading}
          error={data.error}
          user={data.user}
          cloudStatus={data.cloudStatus}
          completedIds={completedIds}
          t={t}
          onRetry={() => void data.refreshAqiAndPlan(data.profile)}
          onOpenOnboarding={() => { onSelectView('onboarding'); }}
          onOpenHacks={() => { onSelectView('hacks'); }}
          onSelectDetail={onSelectDetail}
          onSavePlan={() => void data.handleSavePlan()}
          onSignIn={() => void data.handleSignIn()}
          onSignInGuest={() => void data.handleSignInAnonymously()}
        />
      ) : (
        <AppSecondaryTabs
          data={data}
          view={view}
          theme={theme}
          fontSize={fontSize}
          reduceMotion={reduceMotion}
          t={t}
          onSelectDetail={onSelectDetail}
          onToggleTheme={onToggleTheme}
          onSetFontSize={onSetFontSize}
          onToggleReduceMotion={onToggleReduceMotion}
          onSetLanguage={onSetLanguage}
          onClearData={onClearData}
        />
      )}
    </StitchShell>
  );
}
