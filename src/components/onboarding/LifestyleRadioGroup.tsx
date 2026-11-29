interface RadioOption<T extends string> {
  value: T;
  label: string;
}

interface LifestyleRadioGroupProps<T extends string> {
  legend: string;
  name: string;
  selectedValue: T;
  options: readonly RadioOption<T>[];
  onSelect: (next: T) => void;
}

/**
 * Reusable accessible radio list group styled in the editorial bordered panel pattern.
 */
export function LifestyleRadioGroup<T extends string>({
  legend,
  name,
  selectedValue,
  options,
  onSelect,
}: LifestyleRadioGroupProps<T>) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
      <legend className="font-label text-[0.8125rem] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
        {legend}
      </legend>
      <div className="rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="min-h-[44px] px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-body text-[1rem] text-light-on-surface dark:text-dark-on-surface"
          >
            <input
              type="radio"
              name={name}
              checked={selectedValue === opt.value}
              onChange={() => { onSelect(opt.value); }}
              className="w-5 h-5 accent-light-primary dark:accent-dark-primary shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
