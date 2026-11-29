export const STARTER_PROMPTS_EN = [
  'Is it safe for kids to play outside today?',
  'Best time to open windows today?',
  'How do I build a safe DIY box-fan filter?',
];

export const STARTER_PROMPTS_HI = [
  'क्या आज बच्चों का बाहर खेलना सुरक्षित है?',
  'आज खिड़कियाँ खोलने का सबसे अच्छा समय क्या है?',
  'कम खर्च में DIY बॉक्स-फैन एयर फ़िल्टर कैसे बनाएं?',
];

interface ChatStarterPromptsProps {
  starters: readonly string[];
  disabled: boolean;
  onSelectPrompt: (prompt: string) => void;
}

/**
 * Suggested starter questions for air quality advice.
 */
export function ChatStarterPrompts({ starters, disabled, onSelectPrompt }: ChatStarterPromptsProps) {
  return (
    <section aria-labelledby="suggested-heading" className="flex flex-col gap-2">
      <h2
        id="suggested-heading"
        className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        Suggested questions
      </h2>
      <div className="flex flex-wrap gap-2">
        {starters.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={disabled}
            onClick={() => { onSelectPrompt(prompt); }}
            className="min-h-[44px] px-3 py-2 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>
    </section>
  );
}
