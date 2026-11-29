import type { SyntheticEvent } from 'react';
import { TEXT_LIMITS } from '../../shared/constants';

interface ChatComposerProps {
  input: string;
  placeholder: string;
  disabled: boolean;
  streaming: boolean;
  onInputChange: (next: string) => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
  onStop: () => void;
}

/**
 * Fixed bottom composer bar docked above the 56px navigation bar.
 */
export function ChatComposer({
  input,
  placeholder,
  disabled,
  streaming,
  onInputChange,
  onSubmit,
  onStop,
}: ChatComposerProps) {
  return (
    <div className="fixed bottom-14 inset-x-0 z-20 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[720px] mx-auto">
        <form onSubmit={onSubmit} className="px-4 py-2 flex items-center gap-2">
          <label htmlFor="chat-input" className="sr-only">
            {placeholder}
          </label>
          <input
            id="chat-input"
            type="text"
            maxLength={TEXT_LIMITS.CHAT_TURN}
            value={input}
            onChange={(e) => { onInputChange(e.target.value); }}
            placeholder={placeholder}
            disabled={disabled}
            className="flex-1 min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          />
          {streaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop response"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={disabled || !input.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                send
              </span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
