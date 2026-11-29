import { useEffect, useState } from 'react';
import { subscribeMapsQuotaExceeded } from '../services/quotaEvents';
import { STORAGE_KEYS } from '../shared/constants';
import type { Language } from '../shared/schemas/profile.schema';
import { useShellDomSync } from './shell/useShellDomSync';
import { useShellRouteFocus } from './shell/useShellRouteFocus';

export type ActiveView =
  | 'dashboard'
  | 'hacks'
  | 'chat'
  | 'community'
  | 'settings'
  | 'onboarding'
  | 'detail';

export type FontSizeOption = '14px' | '16px' | '18px' | '20px';

function loadInitialTheme(): 'light' | 'dark' {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadCompletedActions(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.COMPLETED_ACTIONS);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function getInitialReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Manages client-side presentation preferences, announcements, and focus management.
 */
export function useAppShellState(language: Language, selectedDetailId: string | undefined) {
  const [view, setView] = useState<ActiveView>('dashboard');
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>(loadCompletedActions);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [fontSize, setFontSize] = useState<FontSizeOption>('16px');
  const [reduceMotion, setReduceMotion] = useState<boolean>(getInitialReducedMotion);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => subscribeMapsQuotaExceeded(() => { setQuotaExceeded(true); }), []);

  useShellDomSync({ theme, fontSize, reduceMotion, language });
  const { routeAnnouncement } = useShellRouteFocus(view, selectedDetailId);

  const toggleTheme = () => { setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')); };

  const handleToggleDone = (id: string) => {
    setCompletedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEYS.COMPLETED_ACTIONS, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const resetShellPreferences = () => {
    setCompletedIds({});
    setTheme('light');
    setFontSize('16px');
    setReduceMotion(false);
  };

  return {
    view,
    setView,
    completedIds,
    theme,
    fontSize,
    setFontSize,
    reduceMotion,
    setReduceMotion,
    quotaExceeded,
    routeAnnouncement,
    toggleTheme,
    handleToggleDone,
    resetShellPreferences,
  };
}
