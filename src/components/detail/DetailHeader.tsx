interface DetailHeaderProps {
  theme: 'light' | 'dark';
  onBack: () => void;
  onToggleTheme: () => void;
}

/**
 * Sticky top header for RecommendationDetailView with back button and theme switch.
 */
export function DetailHeader({ theme, onBack, onToggleTheme }: DetailHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-light-background/95 dark:bg-dark-background/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <p className="font-headline font-semibold text-[1.0625rem] text-light-on-surface dark:text-dark-on-surface">
          Recommendation detail
        </p>
      </div>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          {theme === 'dark' ? 'light_mode' : 'dark_mode'}
        </span>
      </button>
    </header>
  );
}
