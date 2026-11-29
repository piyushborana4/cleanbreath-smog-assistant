import type { User } from 'firebase/auth';
import { useGoogleChatSpaces } from '../hooks/useGoogleChatSpaces';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import { GoogleChatBroadcastBar } from './GoogleChatBroadcastBar';

/**
 * Props for the Workspace Google Chat alert broadcasting panel.
 */
export interface GoogleChatPanelProps {
  aqi: AirQualitySnapshot | null;
  plan: PersonalizedDailyPlan | null;
  user: User | null;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * Google Chat integration panel allowing users to connect their Google Workspace account
 * and broadcast smog alerts and daily health plans to Google Chat spaces.
 */
export function GoogleChatPanel({ aqi, plan }: GoogleChatPanelProps) {
  const {
    token,
    spaces,
    selectedSpace,
    setSelectedSpace,
    loadingSpaces,
    confirmingSend,
    setConfirmingSend,
    sending,
    statusMessage,
    fetchSpaces,
    handleAuthAndFetch,
    handleConfirmSendAlert,
  } = useGoogleChatSpaces(aqi, plan);

  return (
    <section
      aria-labelledby="google-chat-heading"
      className="p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="google-chat-heading"
          className="font-headline font-semibold text-[1.125rem] text-light-on-surface dark:text-dark-on-surface"
        >
          Google Chat Integration
        </h2>
        <span className="px-2.5 py-1 rounded-[6px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-secondary-container dark:bg-dark-secondary-container text-[0.75rem] font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container">
          Workspace 1P
        </span>
      </div>

      <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Connect your Google Workspace account to broadcast real-time smog advisories and daily protection plans directly to your team or family Google Chat spaces.
      </p>

      {token ? (
        spaces.length === 0 ? (
          <button
            type="button"
            disabled={loadingSpaces}
            onClick={() => void fetchSpaces(token)}
            className="self-start min-h-[44px] px-4 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-medium text-[0.875rem] text-light-primary dark:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            {loadingSpaces ? 'Loading spaces...' : 'Load Google Chat Spaces'}
          </button>
        ) : (
          <GoogleChatBroadcastBar
            spaces={spaces}
            selectedSpace={selectedSpace}
            aqi={aqi}
            confirmingSend={confirmingSend}
            sending={sending}
            onSelectSpace={setSelectedSpace}
            onRequestConfirm={() => {
              setConfirmingSend(true);
            }}
            onCancelConfirm={() => {
              setConfirmingSend(false);
            }}
            onConfirmSend={handleConfirmSendAlert}
          />
        )
      ) : (
        <button
          type="button"
          onClick={() => void handleAuthAndFetch()}
          className="self-start inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-[0.875rem] font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          <GoogleIcon />
          <span>Sign in with Google (Chat)</span>
        </button>
      )}

      {statusMessage && (
        <p role="status" className="text-[0.875rem] text-light-primary dark:text-dark-primary font-medium">
          {statusMessage}
        </p>
      )}
    </section>
  );
}
