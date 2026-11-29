/**
 * Non-intrusive notice shown when Google Maps Platform quota is exhausted
 * while Open-Meteo fallback live AQI keeps serving households.
 */
export function QuotaBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-4 py-2 text-center text-[0.875rem] text-light-on-surface dark:text-dark-on-surface"
    >
      <span>
        Google Maps Platform quota reached. Visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-light-primary dark:text-dark-primary underline"
        >
          maps developer site
        </a>{' '}
        for account instructions. Fallback live AQI remains active.
      </span>
    </div>
  );
}
