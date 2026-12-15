import { Disc3, Heart, Home } from 'lucide-react';
import { UI_TEXT, type Language } from '../lib/i18n';
import type { SidebarTab } from './Sidebar';

interface MobileNavProps {
  activeTab: SidebarTab;
  favoritesCount: number;
  lang: Language;
  onChangeTab: (tab: SidebarTab) => void;
}

export function MobileNav({
  activeTab,
  favoritesCount,
  lang,
  onChangeTab,
}: MobileNavProps) {
  const t = UI_TEXT[lang].nav;

  const items: { id: SidebarTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'dial', label: t.dialShort, icon: Disc3 },
    { id: 'favorites', label: t.favoritesShort, icon: Heart, badge: favoritesCount },
  ];

  return (
    <nav
      className="z-30 shrink-0 border-t border-white/[0.08] bg-[var(--surface-base)] px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      aria-label={t.mobileNavLabel}
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 text-[12px] font-medium transition-colors duration-150 touch-manipulation ${
                active ? 'text-[#ededed]' : 'text-[#85858b] active:text-[#a1a1a6]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`h-5 w-5 transition-colors duration-150 ${
                    active ? 'text-[#1ed760]' : ''
                  }`}
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono-meta absolute -top-1 -right-3 flex h-4 min-w-4 items-center justify-center rounded-md bg-[#1ed760] px-1 text-[11px] font-semibold leading-none text-black">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
