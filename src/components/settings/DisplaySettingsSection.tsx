import type { FontSizeOption } from '../../hooks/useAppShellState';
import type { Translations } from '../../i18n/translations';
import type { Language } from '../../shared/schemas/profile.schema';
import { DisplayPreferencesCard } from './DisplayPreferencesCard';
import { LanguageSettingsCard } from './LanguageSettingsCard';

interface DisplaySettingsSectionProps {
  language: Language;
  theme: 'light' | 'dark';
  fontSize: FontSizeOption;
  reduceMotion: boolean;
  t: Translations;
  onSetLanguage: (lang: Language) => void;
  onSetFontSize: (size: FontSizeOption) => void;
  onToggleTheme: () => void;
  onToggleReduceMotion: (next: boolean) => void;
}

/**
 * Composite settings section containing language, text size, color theme, and motion options.
 */
export function DisplaySettingsSection({
  language,
  theme,
  fontSize,
  reduceMotion,
  t,
  onSetLanguage,
  onSetFontSize,
  onToggleTheme,
  onToggleReduceMotion,
}: DisplaySettingsSectionProps) {
  return (
    <>
      <LanguageSettingsCard
        language={language}
        t={t}
        onSetLanguage={onSetLanguage}
      />
      <DisplayPreferencesCard
        theme={theme}
        fontSize={fontSize}
        reduceMotion={reduceMotion}
        t={t}
        onSetFontSize={onSetFontSize}
        onToggleTheme={onToggleTheme}
        onToggleReduceMotion={onToggleReduceMotion}
      />
    </>
  );
}
