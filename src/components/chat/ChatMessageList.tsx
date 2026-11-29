import type { ChatMessage } from '../../shared/schemas/chat.schema';

interface ChatMessageListProps {
  messages: ChatMessage[];
  streaming: boolean;
}

/**
 * Accessible live-region message thread rendering user bubbles and CleanBreath responses.
 */
export function ChatMessageList({ messages, streaming }: ChatMessageListProps) {
  return (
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
            Ask about masks, window opening times, indoor filters, or safe outdoor windows for your
            household. Each answer states why it helps and its confidence level.
          </p>
        </article>
      ) : (
        messages.map((msg, idx) =>
          msg.role === 'user' ? (
            <div
              key={`u-${String(idx)}`}
              className="self-end max-w-[85%] p-4 rounded-[12px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
            >
              <p className="font-body text-[1rem] whitespace-pre-wrap">{msg.text}</p>
            </div>
          ) : (
            <article
              key={`m-${String(idx)}`}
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
  );
}
