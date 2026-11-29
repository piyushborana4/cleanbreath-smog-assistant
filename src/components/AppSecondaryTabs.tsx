import { Suspense } from 'react';
import type { ActiveView, FontSizeOption } from '../hooks/useAppShellState';
import type { useCleanBreath } from '../hooks/useCleanBreath';
import type { Translations } from '../i18n/translations';
import type { Language } from '../shared/schemas/profile.schema';
import { LazyChatAssistant, LazyCommunityChecklist, LazyIndoorHacksPanel, LazySettingsView, TabFallback } from './appLazyTabs';
import type { RecommendationDetailItem } from './RecommendationDetailView';

interface SecondaryTabsProps {
  data: ReturnType<typeof useCleanBreath>;
  view: ActiveView;
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  t: Translations;
  onSelectDetail: (item: RecommendationDetailItem) => void;
  onToggleTheme: () => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleReduceMotion: (next: boolean) => void;
  onSetLanguage: (lang: Language) => void;
  onClearData: () => void;
}

/**
 * Lazy tab panels for Hacks, Chat, Community, and Settings screens.
 */
export function AppSecondaryTabs({
  data,
  view,
  theme,
  fontSize,
  reduceMotion,
  t,
  onSelectDetail,
  onToggleTheme,
  onSetFontSize,
  onToggleReduceMotion,
  onSetLanguage,
  onClearData,
}: SecondaryTabsProps) {
  if (view === 'hacks') {
    return (
      <Suspense fallback={<TabFallback label="Loading indoor air hacks…" />}>
        <LazyIndoorHacksPanel
          hacks={data.plan?.indoorHacks ?? []}
          loading={data.loading}
          t={t}
          onSelectDetail={onSelectDetail}
        />
      </Suspense>
    );
  }

  if (view === 'chat') {
    return (
      <Suspense fallback={<TabFallback label="Loading assistant…" />}>
        <LazyChatAssistant profile={data.profile} aqi={data.aqi} t={t} />
      </Suspense>
    );
  }

  if (view === 'community') {
    return (
      <Suspense fallback={<TabFallback label="Loading community checklist…" />}>
        <LazyCommunityChecklist
          checklist={data.checklist}
          setting={data.communitySetting}
          loading={data.checklistLoading}
          t={t}
          user={data.user}
          onEnsureChecklist={() => void data.ensureCommunityChecklist()}
          onSwitchSetting={(next) => void data.switchCommunitySetting(next)}
          onPublishCloud={data.handlePublishChecklist}
          onSignInGuest={() => void data.handleSignInAnonymously()}
        />
      </Suspense>
    );
  }

  return (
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
  );
}
