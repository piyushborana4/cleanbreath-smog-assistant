import type { ChatSpace } from '../services/googleChatService';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';

interface GoogleChatBroadcastBarProps {
  spaces: ChatSpace[];
  selectedSpace: string;
  aqi: AirQualitySnapshot | null;
  confirmingSend: boolean;
  sending: boolean;
  onSelectSpace: (space: string) => void;
  onRequestConfirm: () => void;
  onCancelConfirm: () => void;
  onConfirmSend: () => Promise<void>;
}

/**
 * Target Google Chat space selector and two-step Confirm/Cancel broadcast trigger.
 */
export function GoogleChatBroadcastBar({
  spaces,
  selectedSpace,
  aqi,
  confirmingSend,
  sending,
  onSelectSpace,
  onRequestConfirm,
  onCancelConfirm,
  onConfirmSend,
}: GoogleChatBroadcastBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <label htmlFor="space-select" className="text-[0.875rem] font-medium">
        Target Space:
      </label>
      <select
        id="space-select"
        value={selectedSpace}
        onChange={(e) => {
          onSelectSpace(e.target.value);
        }}
        className="flex-1 min-h-[44px] px-3 py-2 rounded-[8px] bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant text-[0.875rem]"
      >
        {spaces.map((s) => (
          <option key={s.name} value={s.name}>
            {[s.displayName, s.name].find(Boolean) ?? s.name}
          </option>
        ))}
      </select>
      {confirmingSend ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void onConfirmSend()}
            className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-medium text-[0.875rem]"
          >
            Confirm &amp; Send
          </button>
          <button
            type="button"
            onClick={onCancelConfirm}
            className="min-h-[44px] px-3 rounded-[8px] border border-light-outline dark:border-dark-outline font-medium text-[0.875rem]"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={sending || !selectedSpace || !aqi}
          onClick={onRequestConfirm}
          className="min-h-[44px] px-4 rounded-[8px] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-medium text-[0.875rem] disabled:opacity-50"
        >
          {sending ? 'Sending...' : 'Broadcast Alert'}
        </button>
      )}
    </div>
  );
}
