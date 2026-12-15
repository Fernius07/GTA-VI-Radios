import { STATIONS, type RadioStation } from '../data/stations';
import { STATION_TRACKLISTS, type RadioTrack } from '../data/tracklists';

const STORAGE_KEY = 'gta6_radio_live_session_v1';

export interface RadioSessionState {
  /** Unix ms timestamp when this listener's persistent radio world started */
  anchorTimestamp: number;
  /** Random initial offset (seconds) for every station at anchorTimestamp */
  stationOffsets: Record<string, number>;
  /** Currently / last selected station id */
  currentStationId: string;
  /** Saved favorite station ids */
  favorites: string[];
  /** Volume between 0 and 1 */
  volume: number;
  /** Whether subtle FM dial static burst plays when switching stations */
  fmStaticEnabled: boolean;
  /** Timestamp of the user's previous visit (used to show "away" badge) */
  lastSeenAt: number;
}

function generateRandomOffsets(): Record<string, number> {
  const offsets: Record<string, number> = {};
  for (const station of STATIONS) {
    // Pick a random point inside the full broadcast, avoiding the last 10s edge
    const safeMax = Math.max(1, station.durationSeconds - 10);
    offsets[station.id] = Math.floor(Math.random() * safeMax);
  }
  return offsets;
}

function pickRandomStationId(): string {
  const idx = Math.floor(Math.random() * STATIONS.length);
  return STATIONS[idx].id;
}

export function createFreshSession(existingPrefs?: Partial<Pick<RadioSessionState, 'favorites' | 'volume' | 'fmStaticEnabled'>>): RadioSessionState {
  const now = Date.now();
  return {
    anchorTimestamp: now,
    stationOffsets: generateRandomOffsets(),
    currentStationId: pickRandomStationId(),
    favorites: existingPrefs?.favorites ?? [],
    volume: existingPrefs?.volume ?? 0.8,
    fmStaticEnabled: existingPrefs?.fmStaticEnabled ?? true,
    lastSeenAt: now,
  };
}

export function loadOrInitSession(): RadioSessionState {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RadioSessionState>;
      if (
        typeof parsed.anchorTimestamp === 'number' &&
        parsed.stationOffsets &&
        typeof parsed.currentStationId === 'string' &&
        STATIONS.some((s) => s.id === parsed.currentStationId)
      ) {
        // Ensure any newly added stations also get a deterministic random offset
        const mergedOffsets: Record<string, number> = { ...parsed.stationOffsets };
        for (const s of STATIONS) {
          if (typeof mergedOffsets[s.id] !== 'number') {
            mergedOffsets[s.id] = Math.floor(Math.random() * Math.max(1, s.durationSeconds - 10));
          }
        }

        const hydrated: RadioSessionState = {
          anchorTimestamp: parsed.anchorTimestamp,
          stationOffsets: mergedOffsets,
          currentStationId: parsed.currentStationId,
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          volume: typeof parsed.volume === 'number' ? Math.min(1, Math.max(0, parsed.volume)) : 0.8,
          fmStaticEnabled: typeof parsed.fmStaticEnabled === 'boolean' ? parsed.fmStaticEnabled : true,
          lastSeenAt: now,
        };
        saveSession(hydrated);
        return hydrated;
      }
    }
  } catch {
    // Ignore corrupt localStorage and start fresh
  }

  const fresh = createFreshSession();
  saveSession(fresh);
  return fresh;
}

export function saveSession(state: RadioSessionState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        lastSeenAt: Date.now(),
      })
    );
  } catch {
    // Storage quota or private browsing fallback
  }
}

/**
 * Computes the exact simulated live broadcast timestamp (in seconds)
 * for a given station at `nowMs`. Because every station advances continuously
 * from `anchorTimestamp`, returning hours or days later places the listener
 * further ahead in the broadcast, wrapping seamlessly around the audio duration.
 */
export function getLivePositionSeconds(
  station: RadioStation,
  state: RadioSessionState,
  actualDurationSeconds?: number,
  nowMs: number = Date.now()
): number {
  const duration =
    actualDurationSeconds && Number.isFinite(actualDurationSeconds) && actualDurationSeconds > 0
      ? actualDurationSeconds
      : station.durationSeconds;

  const baseOffset = state.stationOffsets[station.id] ?? 0;
  const elapsedSeconds = Math.max(0, (nowMs - state.anchorTimestamp) / 1000);
  const rawPos = (baseOffset + elapsedSeconds) % duration;
  return rawPos < 0 ? 0 : rawPos;
}

export interface CurrentTrackInfo {
  track: RadioTrack;
  nextTrack?: RadioTrack;
  trackElapsed: number;
  trackDuration: number;
  index: number;
  total: number;
}

/**
 * Returns the track currently playing at `positionSeconds` for a music station,
 * or null if the station has no tracklist (e.g., talk radio).
 */
export function getCurrentTrack(
  stationId: string,
  positionSeconds: number,
  stationDurationSeconds: number
): CurrentTrackInfo | null {
  const tracks = STATION_TRACKLISTS[stationId];
  if (!tracks || tracks.length === 0) return null;

  let index = 0;
  for (let i = 0; i < tracks.length; i++) {
    if (tracks[i].start <= positionSeconds) {
      index = i;
    } else {
      break;
    }
  }

  const track = tracks[index];
  const nextTrack = tracks[index + 1];
  const nextStart = nextTrack ? nextTrack.start : Math.max(track.start + 1, stationDurationSeconds);
  const trackDuration = Math.max(1, nextStart - track.start);
  const trackElapsed = Math.min(trackDuration, Math.max(0, positionSeconds - track.start));

  return {
    track,
    nextTrack,
    trackElapsed,
    trackDuration,
    index,
    total: tracks.length,
  };
}
