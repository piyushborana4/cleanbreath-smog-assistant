import { Suspense } from 'react';
import type { ActiveView, FontSizeOption } from '../hooks/useAppShellState';
import type { useCleanBreath } from '../hooks/useCleanBreath';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';
import { LazyChatAssistant, LazyCommunityChecklist, LazyIndoorHacksPanel, LazySettingsView, TabFallback } from './appLazyTabs';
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
 * Renders main tabbed workspace screens wrapped inside StitchShell so only one `<main>` is active.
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
      {view === 'dashboard' && (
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
          onRetry={() => void data.refreshAqiAndPlan(data.profile, data.communitySetting)}
          onOpenOnboarding={() => { onSelectView('onboarding'); }}
          onOpenHacks={() => { onSelectView('hacks'); }}
          onSelectDetail={onSelectDetail}
          onSavePlan={() => void data.handleSavePlan()}
          onSignIn={() => void data.handleSignIn()}
          onSignInGuest={() => void data.handleSignInAnonymously()}
        />
      )}

      {view === 'hacks' && (
        <Suspense fallback={<TabFallback label="Loading indoor air hacks…" />}>
          <LazyIndoorHacksPanel
            hacks={data.plan?.indoorHacks ?? []}
            loading={data.loading}
            t={t}
            onSelectDetail={onSelectDetail}
          />
        </Suspense>
      )}

      {view === 'chat' && (
        <Suspense fallback={<TabFallback label="Loading assistant…" />}>
          <LazyChatAssistant profile={data.profile} aqi={data.aqi} t={t} />
        </Suspense>
      )}

      {view === 'community' && (
        <Suspense fallback={<TabFallback label="Loading community checklist…" />}>
          <LazyCommunityChecklist
            checklist={data.checklist}
            setting={data.communitySetting}
            loading={data.checklistLoading}
            t={t}
            user={data.user}
            onSwitchSetting={(next) => void data.switchCommunitySetting(next)}
            onPublishCloud={data.handlePublishChecklist}
            onSignInGuest={() => void data.handleSignInAnonymously()}
          />
        </Suspense>
      )}

      {view === 'settings' && (
        <Suspense fallback={<TabFallback label="Loading settings…" />}>
          <LazySettingsView
            language={data.profile.language}
            theme={theme}
            fontSize={fontSize}
            reduceMotion={reduceMotion}
            user={data.user}
            savedPlans={data.savedPlans}
            cloudStatus={data.cloudStatus}
            t={t}
            onSetLanguage={onSetLanguage}
            onSetFontSize={onSetFontSize}
            onToggleTheme={onToggleTheme}
            onToggleReduceMotion={onToggleReduceMotion}
            onSignIn={() => void data.handleSignIn()}
            onSignInGuest={() => void data.handleSignInAnonymously()}
            onSignOut={() => void data.handleSignOut()}
            onDeletePlan={(id) => void data.handleDeletePlan(id)}
            onClearData={onClearData}
          />
        </Suspense>
      )}
    </StitchShell>
  );
}
