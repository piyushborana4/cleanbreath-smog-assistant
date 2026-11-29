import { useEffect, useRef, useState } from 'react';
import { subscribeMapsQuotaExceeded } from '../services/quotaEvents';
import { STORAGE_KEYS } from '../shared/constants';
import type { Language } from '../shared/schemas/profile.schema';

/**
 * Supported active route views inside CleanBreath.
 */
export type ActiveView =
  | 'dashboard'
  | 'hacks'
  | 'chat'
  | 'community'
  | 'settings'
  | 'onboarding'
  | 'detail';

/**
 * Supported base font sizes for readability settings.
 */
export type FontSizeOption = '14px' | '16px' | '18px' | '20px';

const VIEW_ANNOUNCEMENTS: Record<ActiveView, string> = {
  dashboard: 'Today’s Air Quality',
  onboarding: 'Household Profile Setup',
  detail: 'Recommendation Detail',
  hacks: 'Indoor Air Hacks',
  chat: 'Ask CleanBreath',
  community: 'Community Checklist',
  settings: 'Settings',
};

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
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, boolean>)
      : {};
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
 * Manages client-side presentation preferences (theme, font size, reduced motion, done IDs),
 * route announcements, focus restoration, and Google Maps quota banner subscription.
 */
export function useAppShellState(language: Language, selectedDetailId: string | undefined) {
  const [view, setView] = useState<ActiveView>('dashboard');
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>(loadCompletedActions);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [fontSize, setFontSize] = useState<FontSizeOption>('16px');
  const [reduceMotion, setReduceMotion] = useState<boolean>(getInitialReducedMotion);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');
  const isFirstViewRender = useRef(true);

  useEffect(() => subscribeMapsQuotaExceeded(() => { setQuotaExceeded(true); }), []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (isFirstViewRender.current) {
      isFirstViewRender.current = false;
      return;
    }
    setRouteAnnouncement(VIEW_ANNOUNCEMENTS[view]);
    const frame = window.requestAnimationFrame(() => {
      const heading = document.querySelector('#main-content h1');
      if (heading instanceof HTMLElement) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus();
      } else {
        document.getElementById('main-content')?.focus();
      }
    });
    return () => { window.cancelAnimationFrame(frame); };
  }, [view, selectedDetailId]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = fontSize;
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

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
