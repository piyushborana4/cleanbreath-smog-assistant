import { STEP_LABELS } from '../../hooks/useOnboardingWizard';

const STEP_ITEMS: readonly (readonly [1 | 2 | 3, string])[] = [
  [1, 'Step 1: Neighbourhood'],
  [2, 'Step 2: Household'],
  [3, 'Step 3: Lifestyle'],
];

/**
 * Accessible `<ol>` step indicator marking the active step with `aria-current="step"`.
 */
export function OnboardingStepNav({ step }: { step: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Onboarding steps" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span
          aria-live="polite"
          className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary tabular-nums"
        >
          {STEP_LABELS[step]}
        </span>
      </div>
      <ol className="grid grid-cols-3 gap-2 list-none p-0 m-0">
        {STEP_ITEMS.map(([n, label]) => (
          <li
            key={n}
            aria-current={step === n ? 'step' : undefined}
            className={`h-1.5 rounded-[6px] ${
              step >= n
                ? 'bg-light-primary dark:bg-dark-primary'
                : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest'
            }`}
          >
            <span className="sr-only">{label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
