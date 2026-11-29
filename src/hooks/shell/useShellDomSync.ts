import { useEffect } from 'react';
import { STORAGE_KEYS } from '../../shared/constants';
import type { Language } from '../../shared/schemas/profile.schema';
import type { FontSizeOption } from '../useAppShellState';

interface ShellDomSyncProps {
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  language: Language;
}

/**
 * Synchronizes HTML document attributes and localStorage with theme, font size, motion, and language.
 */
export function useShellDomSync({ theme, fontSize, reduceMotion, language }: ShellDomSyncProps) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
}
