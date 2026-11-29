import { lazy } from 'react';

/**
 * Lazy-loaded Indoor Air Hacks tab screen.
 */
export const LazyIndoorHacksPanel = lazy(async () => {
  const mod = await import('./IndoorHacksPanel');
  return { default: mod.IndoorHacksPanel };
});

/**
 * Lazy-loaded Ask CleanBreath streaming chat tab screen.
 */
export const LazyChatAssistant = lazy(async () => {
  const mod = await import('./ChatAssistant');
  return { default: mod.ChatAssistant };
});

/**
 * Lazy-loaded Community Checklist tab screen.
 */
export const LazyCommunityChecklist = lazy(async () => {
  const mod = await import('./CommunityChecklist');
  return { default: mod.CommunityChecklist };
});

/**
 * Lazy-loaded Settings tab screen.
 */
export const LazySettingsView = lazy(async () => {
  const mod = await import('./SettingsView');
  return { default: mod.SettingsView };
});

/**
 * Accessible suspense fallback rendered inside the shell while a tab chunk loads.
 */
export function TabFallback({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-live="polite" className="flex-1 px-4 py-6">
      <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </p>
    </div>
  );
}
