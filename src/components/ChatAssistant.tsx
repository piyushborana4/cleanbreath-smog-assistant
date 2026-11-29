import { useChatAssistant } from '../hooks/useChatAssistant';
import type { Translations } from '../i18n/translations';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';
import { getLocalizedAqiText } from '../shared/utils/aqiCategories';
import { ChatComposer } from './chat/ChatComposer';
import { ChatMessageList } from './chat/ChatMessageList';
import {
  ChatStarterPrompts,
  STARTER_PROMPTS_EN,
  STARTER_PROMPTS_HI,
} from './chat/ChatStarterPrompts';

interface ChatAssistantProps {
  profile: HouseholdProfile;
  aqi: AirQualitySnapshot | null;
  t: Translations;
}

/**
 * Editorial Ask CleanBreath streaming assistant grounded in profile and live AQI.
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

        <ChatStarterPrompts
          starters={starters}
          disabled={!aqi || streaming}
          onSelectPrompt={(p) => { void sendQuestion(p); }}
        />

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
