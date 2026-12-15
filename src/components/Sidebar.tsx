import { Disc3, Heart, Home, X } from 'lucide-react';
import type { RadioStation } from '../data/stations';
import { UI_TEXT, type Language } from '../lib/i18n';
import { StationArtwork } from './StationArtwork';

export type SidebarTab = 'home' | 'favorites' | 'dial';

interface SidebarProps {
  activeTab: SidebarTab;
  lang: Language;
  stations: RadioStation[];
  onChangeTab: (tab: SidebarTab) => void;
  currentStation: RadioStation;
  isPlaying: boolean;
  favorites: string[];
  onSelectStation: (stationId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  lang,
  stations,
  onChangeTab,
  currentStation,
  isPlaying,
  favorites,
  onSelectStation,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const t = UI_TEXT[lang].nav;

  const navItems: { id: SidebarTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'dial', label: t.dial, icon: Disc3 },
    { id: 'favorites', label: t.favorites, icon: Heart, badge: favorites.length },
  ];

  const content = (
    <aside className="flex h-full w-72 flex-col gap-2 bg-[var(--surface-base)] p-2 select-none">
      {/* Brand + Main Navigation Card */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-4">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/gta6-logo.webp"
              alt="GTA VI"
              className="h-10 w-auto shrink-0 object-contain"
              draggable={false}
            />
            <div>
              <div className="font-display text-base font-bold leading-none text-[#ededed]">
                Radio
              </div>
              <p className="mt-1 text-[12px] text-[#85858b]">
                The Sound of Leonida
              </p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-[#a1a1a6] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[#ededed] lg:hidden"
            aria-label={t.closeMenu}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--surface-hover)] text-[#ededed]'
                    : 'text-[#a1a1a6] hover:bg-white/[0.04] hover:text-[#ededed]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${active ? 'text-[#1ed760]' : ''}`} />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono-meta text-[12px] font-medium text-[#85858b]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Stations Library List */}
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)]">
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <span className="text-[12px] font-semibold text-[#85858b]">
            {t.stationsTitle}
          </span>
          <span className="font-mono-meta text-[12px] text-[#85858b]">
            {stations.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
          {stations.map((station) => {
            const isActive = station.id === currentStation.id;
            const isFav = favorites.includes(station.id);
            return (
              <button
                key={station.id}
                onClick={() => {
                  onSelectStation(station.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors duration-150 ${
                  isActive
                    ? 'bg-[var(--surface-hover)] text-[#ededed]'
                    : 'text-[#a1a1a6] hover:bg-white/[0.04]'
                }`}
              >
                <StationArtwork
                  station={station}
                  size="xs"
                  isPlaying={isActive && isPlaying}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`truncate text-sm font-medium ${
                        isActive ? 'text-[#1ed760]' : 'text-[#ededed]'
                      }`}
                    >
                      {station.name}
                    </span>
                  </div>
                  <p className="truncate text-[12px] text-[#85858b]">
                    <span className="font-mono-meta">{station.frequency}</span> · {station.styles[0]}
                  </p>
                </div>
                {isFav && (
                  <Heart className="h-3.5 w-3.5 shrink-0 fill-[#1ed760] text-[#1ed760]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block lg:h-full lg:shrink-0">{content}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
