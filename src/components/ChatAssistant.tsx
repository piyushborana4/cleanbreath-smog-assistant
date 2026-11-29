import { useChatAssistant } from '../hooks/useChatAssistant';
import type { Translations } from '../i18n/translations';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../shared/utils/aqiCategories';
import { ChatComposer } from './chat/ChatComposer';
import { ChatMessageList } from './chat/ChatMessageList';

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
  const { messages, input, setInput, streaming, chatError, sendQuestion, handleSubmit, handleStop } =
    useChatAssistant(profile, aqi);

  const starters = profile.language === 'hi' ? STARTER_PROMPTS_HI : STARTER_PROMPTS_EN;
  const localized = aqi ? getLocalizedAqiText(aqi.category, profile.language) : null;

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
            {aqi && localized ? ` (AQI ${String(aqi.aqi)} · ${localized.label})` : ''}.
          </p>
        </div>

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

        <ChatMessageList messages={messages} streaming={streaming} />

        {chatError && (
          <p
            role="alert"
            className="p-3 rounded-[8px] bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[0.875rem] font-medium"
          >
            {chatError}
          </p>
        )}
      </main>

      <ChatComposer
        input={input}
        placeholder={t.askPlaceholder}
        disabled={!aqi}
        streaming={streaming}
        onInputChange={setInput}
        onSubmit={handleSubmit}
        onStop={handleStop}
      />
    </>
  );
}
