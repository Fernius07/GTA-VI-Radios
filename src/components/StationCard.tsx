import { Heart, Pause, Play } from 'lucide-react';
import type { RadioStation } from '../data/stations';
import { GENRE_LABELS, UI_TEXT, type Language } from '../lib/i18n';
import { StationArtwork } from './StationArtwork';

interface StationCardProps {
  station: RadioStation;
  isActive: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  lang: Language;
  onSelect: () => void;
  onToggleFavorite: () => void;
}

export function StationCard({
  station,
  isActive,
  isPlaying,
  isFavorite,
  lang,
  onSelect,
  onToggleFavorite,
}: StationCardProps) {
  const t = UI_TEXT[lang];
  const genreLabel = GENRE_LABELS[lang][station.category];

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative flex cursor-pointer flex-col rounded-xl p-3 sm:p-4 border transition-colors duration-150 touch-manipulation ${
        isActive
          ? 'bg-[var(--surface-hover)] border-[#1ed760]/40'
          : 'bg-[var(--surface-card)] border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]'
      }`}
    >
      {/* Square Cover + Floating Play Button */}
      <div className="relative mb-3">
        <StationArtwork station={station} size="md" />

        {/* Live indicator pill when active */}
        {isActive && (
          <span className="absolute top-2 left-2 z-20 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[#0f0f10]/85 px-2 py-0.5 text-[12px] font-medium text-[#ededed]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPlaying ? 'bg-[#1ed760]' : 'bg-[#85858b]'
              }`}
            />
            {isPlaying ? t.grid.playingBadge : t.grid.tunedBadge}
          </span>
        )}

        {/* Favorite subtle button top-right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`absolute top-2 right-2 z-20 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[#0f0f10]/80 transition-opacity duration-150 h-8 w-8 ${
            isFavorite
              ? 'flex opacity-100 text-[#1ed760]'
              : 'hidden sm:flex opacity-0 group-hover:opacity-100 text-[#a1a1a6] hover:text-[#ededed]'
          }`}
          aria-label={isFavorite ? t.hero.removeFavorite : t.grid.saveFavorite}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#1ed760]' : ''}`} />
        </button>

        {/* Floating Play Button */}
        <div
          className={`absolute right-2 bottom-2 z-20 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-[#1ed760] text-black transition-[transform,opacity,background-color] duration-150 ${
            isActive
              ? 'translate-y-0 opacity-100'
              : 'translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
          } hover:bg-[#2be06c]`}
        >
          {isActive && isPlaying ? (
            <Pause className="h-4 w-4 fill-black" />
          ) : (
            <Play className="h-4 w-4 fill-black ml-0.5" />
          )}
        </div>
      </div>

      {/* Title & Frequency */}
      <div className="flex items-start justify-between gap-2">
        <h3
          className={`truncate text-sm sm:text-[15px] font-semibold ${
            isActive ? 'text-[#1ed760]' : 'text-[#ededed]'
          }`}
        >
          {station.name}
        </h3>
        <span className="font-mono-meta shrink-0 rounded border border-[var(--border-hairline)] bg-[var(--surface-base)] px-1.5 py-0.5 text-[12px] font-medium text-[#a1a1a6]">
          {station.frequency}
        </span>
      </div>

      {/* Styles / Genre tags */}
      <p className="mt-1 truncate text-[12px] font-medium text-[#a1a1a6]">
        {station.styles.slice(0, 3).join(' · ')}
      </p>

      {/* Description */}
      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#85858b]">
        {station.description}
      </p>

      {/* Footer category (desktop/tablet) */}
      <div className="hidden sm:flex mt-auto pt-3 items-center text-[12px] text-[#85858b]">
        <span>{genreLabel}</span>
      </div>
    </div>
  );
}
