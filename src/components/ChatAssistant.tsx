import { useRef, useState, type FormEvent } from 'react';
import type { Translations } from '../i18n/translations';
import { streamAssistantChat } from '../services/apiClient';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { ChatMessage } from '../shared/schemas/chat.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../shared/utils/aqiCategories';

interface ChatAssistantProps {
  profile: HouseholdProfile;
  aqi: AirQualitySnapshot | null;
  t: Translations;
}

const STARTER_PROMPTS_EN = [
  'Is it safe for kids to play outside today?',
  'Best time to open windows today?',
  'How do I build a safe DIY box-fan filter?',
];

const STARTER_PROMPTS_HI = [
  'क्या आज बच्चों का बाहर खेलना सुरक्षित है?',
  'आज खिड़कियाँ खोलने का सबसे अच्छा समय क्या है?',
  'कम खर्च में DIY बॉक्स-फैन एयर फ़िल्टर कैसे बनाएं?',
];

/**
 * Editorial Ask CleanBreath streaming assistant grounded in household profile and live AQI.
 */
export function ChatAssistant({ profile, aqi, t }: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const starters = profile.language === 'hi' ? STARTER_PROMPTS_HI : STARTER_PROMPTS_EN;
  const localized = aqi ? getLocalizedAqiText(aqi.category, profile.language) : null;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || !aqi || streaming) return;

    const userMsg: ChatMessage = { role: 'user', text: trimmed.slice(0, 600) };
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
        (chunk) => {
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last && last.role === 'model') {
              copy[copy.length - 1] = { role: 'model', text: last.text + chunk };
            }
            return copy;
          });
        },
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 px-4 py-6 pb-40 flex flex-col gap-6 focus:outline-none"
      >
        <div className="flex flex-col gap-1">
          <h1 className="font-headline font-semibold text-[1.5rem] leading-[1.3] text-light-on-surface dark:text-dark-on-surface">
            {t.askTitle}
          </h1>
          <p className="font-body text-[0.875rem] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Answers grounded in {profile.location.locality}
            {aqi && localized ? ` (AQI ${aqi.aqi} · ${localized.label})` : ''}.
          </p>
        </div>

        {/* Suggested Questions */}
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
                disabled={!aqi || streaming}
                onClick={() => void sendQuestion(prompt)}
                className="min-h-[44px] px-3 py-2 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-background dark:focus-visible:ring-offset-dark-background disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>

        {/* Streaming Reply Thread */}
        <section
          aria-live="polite"
          aria-relevant="additions text"
          aria-label="Assistant conversation"
          className="flex flex-col gap-4"
        >
          {messages.length === 0 ? (
            <article className="p-4 sm:p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
              <p className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary">
                CleanBreath guidance
              </p>
              <p className="font-body text-[1rem] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ask about masks, window opening times, indoor filters, or safe outdoor windows for
                your household. Each answer states why it helps and its confidence level.
              </p>
            </article>
          ) : (
            messages.map((msg, idx) =>
              msg.role === 'user' ? (
                <div
                  key={`u-${idx}`}
                  className="self-end max-w-[85%] p-4 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                >
                  <p className="font-body text-[1rem] whitespace-pre-wrap">{msg.text}</p>
                </div>
              ) : (
                <article
                  key={`m-${idx}`}
                  className="p-4 sm:p-5 rounded-[12px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5"
                >
                  <p className="font-label text-[0.8125rem] font-medium text-light-primary dark:text-dark-primary">
                    CleanBreath
                  </p>
                  <p className="font-body text-[1rem] whitespace-pre-wrap">
                    {msg.text || (streaming && idx === messages.length - 1 ? 'Thinking…' : '')}
                  </p>
                </article>
              ),
            )
          )}
        </section>

        {chatError && (
          <p
            role="alert"
            className="p-3 rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium"
          >
            {chatError}
          </p>
        )}
      </main>

      {/* Fixed Composer Bar docked directly above 56px bottom nav */}
      <div className="fixed bottom-14 inset-x-0 z-20 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[720px] mx-auto">
          <form onSubmit={handleSubmit} className="px-4 py-2 flex items-center gap-2">
            <label htmlFor="chat-input" className="sr-only">
              {t.askPlaceholder}
            </label>
            <input
              id="chat-input"
              type="text"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.askPlaceholder}
              disabled={!aqi}
              className="flex-1 min-h-[44px] px-3 rounded-[8px] bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-[1rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            />
            {streaming ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop response"
                className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error dark:focus-visible:ring-dark-error"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!aqi || !input.trim()}
                aria-label="Send question"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[0.875rem] font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  send
                </span>
              </button>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
