import { useRef, useState, type SyntheticEvent } from 'react';
import { streamAssistantChat } from '../services/apiClient';
import { TEXT_LIMITS } from '../shared/constants';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { ChatMessage } from '../shared/schemas/chat.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';

function appendStreamChunk(prev: ChatMessage[], chunk: string): ChatMessage[] {
  const copy = [...prev];
  const last = copy.at(-1);
  if (last?.role === 'model') {
    copy[copy.length - 1] = { role: 'model', text: last.text + chunk };
  }
  return copy;
}

/**
 * Manages CleanBreath grounded SSE chat history, streaming cancellation, and error display.
 */
export function useChatAssistant(profile: HouseholdProfile, aqi: AirQualitySnapshot | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || !aqi || streaming) return;

    const userMsg: ChatMessage = { role: 'user', text: trimmed.slice(0, TEXT_LIMITS.CHAT_TURN) };
    const nextHistory = [...messages, userMsg].slice(-12);

    setMessages([...nextHistory, { role: 'model', text: '' }]);
    setInput('');
    setChatError(null);
    setStreaming(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamAssistantChat(
        { profile, aqi, messages: nextHistory },
        (chunk) => { setMessages((prev) => appendStreamChunk(prev, chunk)); },
        controller.signal,
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setChatError(err instanceof Error ? err.message : 'Unable to stream response.');
      }
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return {
    messages,
    input,
    setInput,
    streaming,
    chatError,
    sendQuestion,
    handleSubmit,
    handleStop,
  };
}
