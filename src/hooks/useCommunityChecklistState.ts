import { useState } from 'react';
import { TIMEOUTS_MS } from '../shared/constants';
import type { CommunityChecklist } from '../shared/schemas/community.schema';

/**
 * Manages local completion checkboxes, clipboard sharing, and cloud publish state
 * for CommunityChecklist.
 */
export function useCommunityChecklistState(
  checklist: CommunityChecklist | null,
  onPublishCloud: () => Promise<string | null>,
) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const items = checklist?.items ?? [];
  const activeCount = items.filter((item) => checkedIds[item.id]).length;

  const handleToggle = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async () => {
    if (!checklist) return;
    try {
      await navigator.clipboard.writeText(checklist.shareableText);
      setCopied(true);
      window.setTimeout(() => { setCopied(false); }, TIMEOUTS_MS.UI_FEEDBACK);
    } catch {
      // Ignore if clipboard permission is blocked
    }
  };

  const handlePublish = async () => {
    const id = await onPublishCloud();
    if (id) setPublishedId(id);
  };

  return {
    items,
    checkedIds,
    activeCount,
    copied,
    publishedId,
    handleToggle,
    handleCopy,
    handlePublish,
  };
}
