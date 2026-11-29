import type { Translations } from '../../i18n/translations';
import type { AppTab } from '../StitchShell';

interface BottomNavBarProps {
  activeTab: AppTab;
  t: Translations;
  onSelectTab: (tab: AppTab) => void;
}

/**
 * 56px 5-tab bottom navigation bar fixed to the bottom of the 720px viewport shell.
 */
export function BottomNavBar({ activeTab, t, onSelectTab }: BottomNavBarProps) {
  const navItems: { id: AppTab; label: string; icon: string }[] = [
    { id: 'dashboard', label: t.tabToday, icon: 'home' },
    { id: 'hacks', label: t.tabHacks, icon: 'home_repair_service' },
    { id: 'chat', label: t.tabAsk, icon: 'chat_bubble_outline' },
    { id: 'community', label: t.tabCommunity, icon: 'groups' },
    { id: 'settings', label: t.tabSettings, icon: 'tune' },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[720px] mx-auto">
        <nav aria-label="Primary navigation" className="grid grid-cols-5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { onSelectTab(item.id); }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-14 px-1 flex flex-col items-center justify-center gap-0.5 font-label text-[0.75rem] leading-tight whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-3 h-0.5 bg-light-primary dark:bg-dark-primary"
                  />
                )}
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
