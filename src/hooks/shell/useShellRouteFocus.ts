import { useEffect, useRef, useState } from 'react';
import type { ActiveView } from '../useAppShellState';

const VIEW_ANNOUNCEMENTS: Record<ActiveView, string> = {
  dashboard: 'Today’s Air Quality',
  onboarding: 'Household Profile Setup',
  detail: 'Recommendation Detail',
  hacks: 'Indoor Air Hacks',
  chat: 'Ask CleanBreath',
  community: 'Community Checklist',
  settings: 'Settings',
};

/**
 * Handles screen-reader live route announcements and focus management across view navigation.
 */
export function useShellRouteFocus(view: ActiveView, selectedDetailId: string | undefined) {
  const [routeAnnouncement, setRouteAnnouncement] = useState('');
  const isFirstViewRender = useRef(true);

  useEffect(() => {
    if (isFirstViewRender.current) {
      isFirstViewRender.current = false;
      return;
    }
    setRouteAnnouncement(VIEW_ANNOUNCEMENTS[view]);
    const frame = window.requestAnimationFrame(() => {
      const heading = document.querySelector('#main-content h1');
      if (heading instanceof HTMLElement) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        heading.focus();
      } else {
        document.getElementById('main-content')?.focus();
      }
    });
    return () => { window.cancelAnimationFrame(frame); };
  }, [view, selectedDetailId]);

  return { routeAnnouncement };
}
