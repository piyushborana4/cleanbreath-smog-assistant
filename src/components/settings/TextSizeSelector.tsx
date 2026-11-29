import type { FontSizeOption } from '../../hooks/useAppShellState';
import { getSegmentBtnClass } from './LanguageSettingsCard';

interface TextSizeSelectorProps {
  fontSize: FontSizeOption;
  label: string;
  onSetFontSize: (size: FontSizeOption) => void;
}

const FONT_SIZES = ['14px', '16px', '18px', '20px'] as const;

/**
 * Segmented 4-button selector for root application font size.
 */
export function TextSizeSelector({ fontSize, label, onSetFontSize }: TextSizeSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <div
        className="grid grid-cols-4 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden divide-x divide-light-outline-variant dark:divide-dark-outline-variant"
        role="group"
        aria-label="Text size"
      >
        {FONT_SIZES.map((sz) => (
          <button
            key={sz}
            type="button"
            aria-pressed={fontSize === sz}
            onClick={() => { onSetFontSize(sz); }}
            className={`${getSegmentBtnClass(fontSize === sz)} tabular-nums`}
          >
            {sz}
          </button>
        ))}
      </div>
    </div>
  );
}
