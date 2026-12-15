import {
  Heart,
  Loader2,
  Pause,
  Play,
  Radio,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RadioStation } from '../data/stations';
import type { CurrentTrackInfo } from '../lib/radioEngine';
import { UI_TEXT, type Language } from '../lib/i18n';
import { StationArtwork } from './StationArtwork';
import { MarqueeText } from './MarqueeText';

interface PlayerBarProps {
  station: RadioStation;
  currentTrack: CurrentTrackInfo | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isFavorite: boolean;
  volume: number;
  isMuted: boolean;
  fmStaticEnabled: boolean;
  lang: Language;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onToggleFavorite: () => void;
  onChangeVolume: (v: number) => void;
  onToggleMute: () => void;
  onToggleFmStatic: () => void;
}

export function PlayerBar({
  station,
  currentTrack,
  isPlaying,
  isBuffering,
  isFavorite,
  volume,
  isMuted,
  fmStaticEnabled,
  lang,
  onTogglePlay,
  onPrev,
  onNext,
  onRandom,
  onToggleFavorite,
  onChangeVolume,
  onToggleMute,
  onToggleFmStatic,
}: PlayerBarProps) {
  const t = UI_TEXT[lang].player;
  const th = UI_TEXT[lang].hero;
  const displayVol = isMuted ? 0 : volume;
  const VolumeIcon =
    displayVol === 0 ? VolumeX : displayVol < 0.5 ? Volume1 : Volume2;

  return (
    <footer className="z-30 shrink-0">
      {/* Mobile Mini-Player (< md) */}
      <div className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--surface-base)] px-3 py-2 md:hidden">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Cover + Title + Artist/Station */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <StationArtwork
              station={station}
              size="xs"
              isPlaying={isPlaying}
              className="shrink-0"
            />
            <div className="min-w-0 flex-1">
              <MarqueeText
                watchKey={`${station.id}-${currentTrack?.track.title ?? ''}-m1`}
                className="text-sm font-semibold text-[#ededed] leading-tight"
              >
                {currentTrack ? currentTrack.track.title : station.name}
              </MarqueeText>
              <div className="mt-0.5 flex items-center gap-1.5 min-w-0 text-[12px] text-[#a1a1a6]">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isPlaying ? 'bg-[#1ed760] animate-pulse' : 'bg-[#85858b]'
                  }`}
                />
                <MarqueeText
                  watchKey={`${station.id}-${currentTrack?.track.artist ?? ''}-${isPlaying}-${lang}-m2`}
                  className="flex-1"
                >
                  {currentTrack
                    ? `${currentTrack.track.artist ? `${currentTrack.track.artist} · ` : ''}${station.name}`
                    : `${isPlaying ? t.live : t.paused} · ${station.frequency}`}
                </MarqueeText>
              </div>
            </div>
          </div>

          {/* Right: Compact Prev / Next / Play */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={onPrev}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#a1a1a6] transition-colors duration-150 active:bg-white/10 active:text-[#ededed] touch-manipulation"
              aria-label={t.prevAria}
            >
              <SkipBack className="h-4 w-4 fill-current" />
            </button>

            <button
              onClick={onNext}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#a1a1a6] transition-colors duration-150 active:bg-white/10 active:text-[#ededed] touch-manipulation"
              aria-label={t.nextAria}
            >
              <SkipForward className="h-4 w-4 fill-current" />
            </button>

            <button
              onClick={onTogglePlay}
              className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg bg-[#ededed] text-black transition-colors duration-150 hover:bg-white touch-manipulation"
              aria-label={isPlaying ? t.pauseAria : t.playAria}
            >
              {isBuffering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-black" />
              ) : (
                <Play className="h-4 w-4 fill-black ml-0.5" />
              )}
            </button>
          </div>
        </div>

        {/* Thin 2px live accent bar along bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.06]">
          <div
            className={`h-full w-full bg-[#1ed760] transition-opacity duration-300 ${
              isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>

      {/* Full Desktop Player (>= md) */}
      <div className="hidden md:block border-t border-[var(--border-hairline)] bg-[var(--surface-base)] px-6 py-3">
        <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(280px,448px)_minmax(0,1fr)] items-center gap-4">
          {/* Left: Active Station Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <StationArtwork
              station={station}
              size="sm"
              isPlaying={isPlaying}
              className="shrink-0"
            />
            <div className="flex min-w-0 items-center gap-1.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <MarqueeText
                    watchKey={`${station.id}-${currentTrack?.track.title ?? ''}-d1`}
                    className="text-sm font-semibold text-[#ededed]"
                  >
                    {currentTrack ? currentTrack.track.title : station.name}
                  </MarqueeText>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2 py-0.5 text-[12px] font-medium text-[#a1a1a6]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isPlaying ? 'bg-[#1ed760] animate-pulse' : 'bg-[#85858b]'
                      }`}
                    />
                    {t.liveBadge}
                  </span>
                </div>
                <MarqueeText
                  watchKey={`${station.id}-${currentTrack?.track.artist ?? ''}-${lang}-d2`}
                  className="text-[12px] text-[#85858b]"
                >
                  {currentTrack
                    ? `${currentTrack.track.artist ? `${currentTrack.track.artist} · ` : ''}${station.name} · ${station.frequency}`
                    : `${station.frequency} · ${station.styles.slice(0, 2).join(' · ')}`}
                </MarqueeText>
              </div>
              <button
                onClick={onToggleFavorite}
                className={`shrink-0 rounded-lg p-1.5 transition-colors duration-150 ${
                  isFavorite ? 'text-[#1ed760]' : 'text-[#85858b] hover:text-[#ededed]'
                }`}
                aria-label={isFavorite ? th.removeFavorite : th.addFavorite}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#1ed760]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Center: Controls + Live Broadcast Signal Status */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-4">
              <button
                onClick={onRandom}
                className="text-[#85858b] transition-colors duration-150 hover:text-[#ededed]"
                title={t.randomTitle}
                aria-label={t.randomAria}
              >
                <Shuffle className="h-4 w-4" />
              </button>

              <button
                onClick={onPrev}
                className="text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
                title={t.prevTitle}
                aria-label={t.prevAria}
              >
                <SkipBack className="h-5 w-5 fill-current" />
              </button>

              <button
                onClick={onTogglePlay}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ededed] text-black transition-colors duration-150 hover:bg-white"
                title={t.playPauseTitle}
                aria-label={isPlaying ? t.pauseAria : t.playAria}
              >
                {isBuffering ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-5 w-5 fill-black" />
                ) : (
                  <Play className="h-5 w-5 fill-black ml-0.5" />
                )}
              </button>

              <button
                onClick={onNext}
                className="text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed]"
                title={t.nextTitle}
                aria-label={t.nextAria}
              >
                <SkipForward className="h-5 w-5 fill-current" />
              </button>

              <button
                onClick={onToggleFmStatic}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium transition-colors duration-150 ${
                  fmStaticEnabled
                    ? 'bg-[#1ed760]/12 text-[#1ed760]'
                    : 'text-[#85858b] hover:text-[#a1a1a6]'
                }`}
                title={t.fmStaticTitle}
              >
                <Radio className="h-3.5 w-3.5" />
                <span className="font-mono-meta">FM</span>
              </button>
            </div>

            <div className="flex w-full max-w-md items-center gap-3 text-[12px] font-medium text-[#85858b]">
              <span className="inline-flex items-center gap-1.5 text-[#a1a1a6]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPlaying ? 'bg-[#1ed760]' : 'bg-[#85858b]'
                  }`}
                />
                {isPlaying ? t.live : t.paused}
              </span>
              <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full w-full rounded-full transition-colors duration-300 ${
                    isPlaying ? 'bg-[#1ed760]' : 'bg-white/15'
                  }`}
                />
              </div>
              <span className="font-mono-meta text-[12px] text-[#a1a1a6]">
                {station.frequency}
              </span>
            </div>
          </div>

          {/* Right: Volume */}
          <div className="flex items-center justify-end gap-3">
            <div className="flex items-center gap-2 w-36">
              <button
                onClick={onToggleMute}
                className="text-[#85858b] transition-colors duration-150 hover:text-[#ededed]"
                title={t.muteTitle}
                aria-label={isMuted ? t.unmuteAria : t.muteAria}
              >
                <VolumeIcon className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={displayVol}
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                className="spotify-slider h-1 min-w-0 flex-1 rounded-full"
                style={{
                  background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${displayVol * 100}%, rgba(255,255,255,0.18) ${displayVol * 100}%, rgba(255,255,255,0.18) 100%)`,
                }}
                aria-label={t.volumeAria}
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
