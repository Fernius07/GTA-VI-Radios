import {
  Heart,
  Loader2,
  Music2,
  Pause,
  Play,
  Shuffle,
} from 'lucide-react';
import type { RadioStation } from '../data/stations';
import type { CurrentTrackInfo } from '../lib/radioEngine';
import { GENRE_LABELS, UI_TEXT, type Language } from '../lib/i18n';
import { StationArtwork } from './StationArtwork';
import { MarqueeText } from './MarqueeText';

interface HeroBannerProps {
  station: RadioStation;
  currentTrack: CurrentTrackInfo | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isFavorite: boolean;
  lang: Language;
  onTogglePlay: () => void;
  onToggleFavorite: () => void;
  onRandomStation: () => void;
}

export function HeroBanner({
  station,
  currentTrack,
  isPlaying,
  isBuffering,
  isFavorite,
  lang,
  onTogglePlay,
  onToggleFavorite,
  onRandomStation,
}: HeroBannerProps) {
  const t = UI_TEXT[lang].hero;
  const tp = UI_TEXT[lang].player;
  const genreLabel = GENRE_LABELS[lang][station.category];

  return (
    <section
      className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-panel)] p-4 md:p-8"
    >
      {/* Compact Mobile "Now Tuned" Card (< md) */}
      <div className="relative z-10 flex flex-col gap-3 md:hidden">
        <div className="flex items-center gap-3">
          <StationArtwork
            station={station}
            size="mobileHero"
            className="shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#a1a1a6]">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isPlaying ? 'bg-[#1ed760]' : 'bg-[#85858b]'
                }`}
              />
              <span className="truncate">
                {isPlaying ? t.live : tp.paused} ·{' '}
                <span className="font-mono-meta">{station.frequency}</span>
              </span>
            </div>
            <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-[#ededed]">
              {station.name}
            </h1>
            <p className="mt-0.5 line-clamp-1 text-[13px] font-medium text-[#a1a1a6]">
              {station.tagline}
            </p>
            {station.hosts && (
              <p className="mt-0.5 line-clamp-1 text-[12px] text-[#85858b]">
                {t.hostedBy} {station.hosts}
              </p>
            )}
          </div>
        </div>

        <p className="line-clamp-2 text-[13px] leading-relaxed text-[#a1a1a6]">
          {station.description}
        </p>

        {currentTrack && (
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1ed760]/12 text-[#1ed760]">
              <Music2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-[#85858b]">
                {t.nowPlaying}
              </p>
              <MarqueeText
                watchKey={`${currentTrack.track.title}-${currentTrack.track.artist}`}
                className="text-[13px] font-semibold text-[#ededed]"
              >
                {currentTrack.track.title}
                {currentTrack.track.artist ? (
                  <span className="font-normal text-[#a1a1a6]">
                    {' '}— {currentTrack.track.artist}
                  </span>
                ) : null}
              </MarqueeText>
            </div>
          </div>
        )}

        <p className="truncate text-[12px] font-medium text-[#85858b]">
          {station.styles.slice(0, 3).join(' · ')}
        </p>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onTogglePlay}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1ed760] px-4 py-2.5 text-sm font-semibold text-black transition-colors duration-150 hover:bg-[#2be06c] active:bg-[#19c454] touch-manipulation"
          >
            {isBuffering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-black" />
            ) : (
              <Play className="h-4 w-4 fill-black ml-0.5" />
            )}
            {isBuffering ? t.tuning : isPlaying ? t.pauseShort : t.tuneShort}
          </button>

          <button
            onClick={onRandomStation}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-2.5 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] touch-manipulation"
          >
            <Shuffle className="h-4 w-4" />
            {t.randomShort}
          </button>

          <button
            onClick={onToggleFavorite}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 touch-manipulation ${
              isFavorite
                ? 'border-[#1ed760]/40 bg-[#1ed760]/12 text-[#1ed760]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[#a1a1a6] hover:bg-[var(--surface-hover)] hover:text-[#ededed]'
            }`}
            title={isFavorite ? t.removeFavorite : t.addFavorite}
            aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#1ed760]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Full Desktop Hero (>= md) */}
      <div className="relative z-10 hidden md:flex md:flex-row md:items-center md:gap-8">
        {/* Artwork Tile */}
        <StationArtwork
          station={station}
          size="xl"
          className="shrink-0"
        />

        {/* Info & Actions */}
        <div className="flex min-w-0 flex-1 flex-col text-left">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#a1a1a6]">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isPlaying ? 'bg-[#1ed760]' : 'bg-[#85858b]'
              }`}
            />
            <span>
              {isPlaying ? t.live : tp.paused} ·{' '}
              <span className="font-mono-meta text-[#ededed]">{station.frequency}</span> ·{' '}
              {genreLabel}
            </span>
          </div>

          <h1 className="font-display mt-2 text-3xl font-bold text-[#ededed] lg:text-4xl">
            {station.name}
          </h1>

          <p className="mt-1 text-base font-medium text-[#a1a1a6]">
            {station.tagline}
          </p>

          {station.hosts && (
            <p className="mt-1 text-[13px] font-medium text-[#85858b]">
              {t.hostedBy} {station.hosts}
            </p>
          )}

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a1a1a6]">
            {station.description}
          </p>

          {currentTrack && (
            <div className="mt-3 inline-flex max-w-full sm:max-w-xl items-center gap-3 self-start rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1ed760]/12 text-[#1ed760]">
                <Music2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-[#85858b]">
                  {t.nowPlaying}
                </p>
                <MarqueeText
                  watchKey={`${currentTrack.track.title}-${currentTrack.track.artist}`}
                  className="text-sm font-semibold text-[#ededed]"
                >
                  {currentTrack.track.title}
                  {currentTrack.track.artist ? (
                    <span className="font-normal text-[#a1a1a6]">
                      {' '}— {currentTrack.track.artist}
                    </span>
                  ) : null}
                </MarqueeText>
              </div>
            </div>
          )}

          <p className="mt-3 text-[13px] font-medium text-[#85858b]">
            {station.styles.join(' · ')}
          </p>

          {/* Primary Action Row */}
          <div className="mt-4 flex flex-wrap items-center justify-start gap-3">
            <button
              onClick={onTogglePlay}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1ed760] px-6 py-3 text-sm font-semibold text-black transition-colors duration-150 hover:bg-[#2be06c] active:bg-[#19c454]"
            >
              {isBuffering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-black" />
              ) : (
                <Play className="h-4 w-4 fill-black ml-0.5" />
              )}
              {isBuffering
                ? t.tuning
                : isPlaying
                  ? t.pauseRadio
                  : t.tuneInLive}
            </button>

            <button
              onClick={onRandomStation}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-4 py-3 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]"
            >
              <Shuffle className="h-4 w-4" />
              {t.changeRandom}
            </button>

            <button
              onClick={onToggleFavorite}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors duration-150 ${
                isFavorite
                  ? 'border-[#1ed760]/40 bg-[#1ed760]/12 text-[#1ed760]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[#a1a1a6] hover:bg-[var(--surface-hover)] hover:text-[#ededed]'
              }`}
              title={isFavorite ? t.removeFavorite : t.addFavorite}
              aria-label={isFavorite ? t.removeFavorite : t.addFavorite}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-[#1ed760]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
