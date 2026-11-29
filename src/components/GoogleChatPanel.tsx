import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import { getAccessToken, signInWithGoogle } from '../services/firebase';
import { listGoogleChatSpaces, sendGoogleChatMessage, type ChatSpace } from '../services/googleChatService';

export interface GoogleChatPanelProps {
  aqi: AirQualitySnapshot | null;
  plan: PersonalizedDailyPlan | null;
  user: User | null;
}

/**
 * Google Chat integration panel allowing users to connect their Google Workspace account
 * and broadcast smog alerts and daily health plans to Google Chat spaces.
 */
export function GoogleChatPanel({ aqi, plan }: GoogleChatPanelProps) {
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [loadingSpaces, setLoadingSpaces] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchSpaces = async (currentToken: string) => {
    setLoadingSpaces(true);
    setStatusMessage(null);
    try {
      const list = await listGoogleChatSpaces(currentToken);
      setSpaces(list);
      if (list.length > 0 && list[0]?.name) {
        setSelectedSpace(list[0].name);
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to load chat spaces.');
    } finally {
      setLoadingSpaces(false);
    }
  };

  const handleAuthAndFetch = async () => {
    setStatusMessage(null);
    try {
      const res = await signInWithGoogle();
      setToken(res.accessToken);
      await fetchSpaces(res.accessToken);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Google Chat sign-in failed.');
    }
  };

  const handleSendAlert = async () => {
    if (!token || !selectedSpace || !aqi) return;

    const message = [
      `🚨 *CleanBreath Smog Alert — AQI ${aqi.aqi} (${aqi.category})*`,
      `Location: ${aqi.locationLabel}`,
      plan ? `Summary: ${plan.personalizationSummary}` : '',
      `Top Routine: ${plan?.routines[0]?.title ?? 'Follow indoor sealing guidance'}`,
      '',
      'Shared via CleanBreath Public Health Assistant.',
    ]
      .filter(Boolean)
      .join('\n');

    const confirmed = window.confirm(
      `Send this smog alert to Google Chat space "${selectedSpace}"?`,
    );
    if (!confirmed) return;

    setSending(true);
    setStatusMessage(null);
    try {
      await sendGoogleChatMessage(token, selectedSpace, message);
      setStatusMessage('Successfully broadcasted smog alert to Google Chat!');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to send Google Chat message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      aria-labelledby="google-chat-heading"
      className="p-5 rounded-[16px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <h2
          id="google-chat-heading"
          className="font-headline font-semibold text-[1.125rem] text-light-on-surface dark:text-dark-on-surface flex items-center gap-2"
        >
          <span>Google Chat Integration</span>
        </h2>
        <span className="px-2.5 py-1 rounded-full text-[0.75rem] font-medium bg-light-accent-soft dark:bg-dark-accent-soft text-light-primary dark:text-dark-primary">
          Workspace 1P
        </span>
      </div>

      <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Connect your Google Workspace account to broadcast real-time smog advisories and daily protection plans directly to your team or family Google Chat spaces.
      </p>

      {!token ? (
        <button
          type="button"
          onClick={() => void handleAuthAndFetch()}
          className="gsi-material-button self-start"
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#ffffff',
            border: '1px solid #dadce0',
            borderRadius: '4px',
            padding: '8px 16px',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: 500,
            color: '#3c4043',
          }}
        >
          <div className="gsi-material-button-icon" style={{ width: '18px', height: '18px', marginRight: '10px' }}>
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
          </div>
          <span>Sign in with Google (Chat)</span>
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          {spaces.length === 0 ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={loadingSpaces}
                onClick={() => void fetchSpaces(token)}
                className="min-h-[44px] px-4 rounded-[8px] border border-light-outline-variant dark:border-dark-outline-variant font-medium text-[0.875rem] text-light-primary dark:text-dark-primary"
              >
                {loadingSpaces ? 'Loading spaces...' : 'Load Google Chat Spaces'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label htmlFor="space-select" className="text-[0.875rem] font-medium text-light-on-surface dark:text-dark-on-surface">
                Target Space:
              </label>
              <select
                id="space-select"
                value={selectedSpace}
                onChange={(e) => setSelectedSpace(e.target.value)}
                className="flex-1 px-3 py-2 rounded-[8px] bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant text-[0.875rem] text-light-on-surface dark:text-dark-on-surface"
              >
                {spaces.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.displayName || s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={sending || !selectedSpace || !aqi}
                onClick={() => void handleSendAlert()}
                className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-medium text-[0.875rem] disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Broadcast Alert'}
              </button>
            </div>
          )}
        </div>
      )}

      {statusMessage && (
        <p role="status" className="text-[0.875rem] text-light-primary dark:text-dark-primary font-medium">
          {statusMessage}
        </p>
      )}
    </section>
  );
}
