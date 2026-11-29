import { useState } from 'react';
import { getAccessToken, signInWithGoogle } from '../services/firebase';
import { listGoogleChatSpaces, sendGoogleChatMessage, type ChatSpace } from '../services/googleChatService';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';

function buildSmogAlertMessage(
  aqi: AirQualitySnapshot,
  plan: PersonalizedDailyPlan | null,
): string {
  return [
    `CleanBreath Smog Alert — AQI ${aqi.aqi} (${aqi.category})`,
    `Location: ${aqi.locationLabel}`,
    plan ? `Summary: ${plan.personalizationSummary}` : '',
    `Top Routine: ${plan?.routines[0]?.title ?? 'Follow indoor sealing guidance'}`,
    '',
    'Shared via CleanBreath Public Health Assistant.',
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Manages Google Chat OAuth spaces loading, inline confirmation state,
 * and smog alert broadcasting without browser modal dialogs.
 */
export function useGoogleChatSpaces(
  aqi: AirQualitySnapshot | null,
  plan: PersonalizedDailyPlan | null,
) {
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [loadingSpaces, setLoadingSpaces] = useState<boolean>(false);
  const [confirmingSend, setConfirmingSend] = useState<boolean>(false);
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

  const handleConfirmSendAlert = async () => {
    if (!token || !selectedSpace || !aqi) return;
    setConfirmingSend(false);
    setSending(true);
    setStatusMessage(null);
    try {
      await sendGoogleChatMessage(token, selectedSpace, buildSmogAlertMessage(aqi, plan));
      setStatusMessage('Successfully broadcasted smog alert to Google Chat!');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Failed to send Google Chat message.');
    } finally {
      setSending(false);
    }
  };

  return {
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
  };
}
