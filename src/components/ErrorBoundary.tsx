import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

/**
 * React ErrorBoundary capturing unexpected UI or Firestore permission errors gracefully.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Captured in component state; suppress noisy console output in production UI
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-[720px] rounded-[12px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface p-6 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2 text-light-error dark:text-dark-error">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              error
            </span>
            <h2 className="font-headline font-semibold text-[1.25rem]">Something went wrong</h2>
          </div>
          <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            CleanBreath encountered a display or data error. Reload the page to continue safely.
          </p>
          <button
            type="button"
            onClick={() => { window.location.reload(); }}
            className="self-start min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface"
          >
            Reload CleanBreath
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
