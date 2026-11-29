import type { User } from 'firebase/auth';
import { useGoogleChatSpaces } from '../hooks/useGoogleChatSpaces';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import { GoogleIcon } from './chat/GoogleIcon';
import { GoogleChatBroadcastBar } from './GoogleChatBroadcastBar';

export interface GoogleChatPanelProps {
  aqi: AirQualitySnapshot | null;
  plan: PersonalizedDailyPlan | null;
  user: User | null;
}

/**
 * Google Chat integration panel for broadcasting smog alerts to Google Chat spaces.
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
        <h2 id="google-chat-heading" className="font-headline font-semibold text-[1.125rem] text-light-on-surface dark:text-dark-on-surface">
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
            onRequestConfirm={() => { setConfirmingSend(true); }}
            onCancelConfirm={() => { setConfirmingSend(false); }}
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
