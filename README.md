# GTA VI Radios

Web radio simulator streaming 25 continuous stations from Leonida and Vice City, backed by a client-side live broadcast clock and HTTP byte-range MP3 delivery.

[Live App](https://gta-vi-radios.vercel.app) · [Wiki](https://github.com/Fernius07/GTA-VI-Radios/wiki) · [Architecture](#architecture) · [Local Setup](#local-setup)

[![CI](https://github.com/Fernius07/GTA-VI-Radios/actions/workflows/ci.yml/badge.svg)](https://github.com/Fernius07/GTA-VI-Radios/actions/workflows/ci.yml)

## Screenshots

![Explore mode showing HeroBanner, station grid, sidebar library, and bottom player bar](docs/screenshots/desktop-explore.png)

![GTA Dial mode showing circular station wheel, active track bar, and player controls](docs/screenshots/desktop-dial.png)

## Overview

Instead of starting tracks from `0:00` on every page load, all 25 stations behave like live broadcasts. On your first visit, the app picks a random starting station and generates an independent random offset per station anchored to `anchorTimestamp` in `localStorage` (`gta6_radio_live_session_v1`). Every station keeps advancing continuously in real time even when paused or when the browser is closed, and returning later drops you straight into the live point of whichever station you tune to.

Music stations resolve active track metadata from timestamped tracklists in `src/data/tracklists.ts`, while talk and podcast stations omit track metadata.

### Key engineering decisions

- **Zero-backend live clock**: Playback positions are computed client-side via `(offset + elapsedSeconds) % duration`, keeping 25 streams synchronized across sessions without WebSockets or server state.
- **Byte-range MP3 streaming (~7.3 GB)**: Individual station MP3 files range from ~71 MB to ~690 MB, so audio is excluded from Git and streamed on demand via `HTTP 206 Partial Content`. Local development uses a custom Vite Connect middleware (`localAudioPlugin`), while production streams directly from Cloudflare R2 via `VITE_AUDIO_BASE_URL`.
- **Lock screen, CarPlay, and Bluetooth**: Integrates with the Media Session API (`setPositionState({ duration: Infinity })` to display a live state instead of a multi-hour track bar, and explicitly clears seek handlers so steering-wheel buttons switch stations). An offscreen `<canvas>` generator (`src/lib/mediaArtwork.ts`) composites each station's background and logo into an opaque 512x512 PNG cached in `artworkCache` and `inFlightCache` so mobile lock screens and head units never reject transparent `.webp` artwork.
- **Synthesized FM static**: Switching stations triggers a 160ms Web Audio API white-noise burst shaped through a bandpass filter sweep (`1600 Hz` to `2800 Hz`, `Q = 1.4`) in `src/lib/fmStatic.ts`, requiring no external audio sample.
- **Minimal render churn**: A 1-second timer in `src/hooks/useRadioPlayer.ts` (`syncCurrentTrack`) compares station ID and track index/start keys in a ref and only triggers React state updates when the active song or station changes.

## Features

- Explore workspace with featured `HeroBanner`, searchable 25-station catalog, genre filter chips, `Favorites` view, responsive sidebar drawer, and mobile `MobileNav` bottom bar.
- Interactive `DialView` wheel using shortest-arc circular wrapping, `var(--ease-out-ui)` horizontal transitions, arrow navigation, and horizontal touch swipe (`|dx| >= 32` while preserving vertical scroll).
- Adaptive `PlayerBar` with overflowing `MarqueeText` tickers (`ResizeObserver`), CSS equalizer bars, volume/mute controls, and toggleable FM static.
- Full bilingual `ES` / `EN` UI and station catalog localization with `navigator.language` detection and `localStorage` persistence.

### Keyboard shortcuts

Handled globally in `src/App.tsx` (ignored while focused inside `<input>`, `<textarea>`, or `contentEditable` elements):

| Key | Action |
|---|---|
| `Space` | Play or pause |
| `ArrowRight` | Next station |
| `ArrowLeft` | Previous station |
| `R` | Tune random station |
| `M` | Mute or unmute |

## Architecture

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/fernius07/gta-vi-radios?utm_source=readme&utm_medium=badge)

[![Architecture diagram of fernius07/gta-vi-radios](https://gitdiagram.com/fernius07/gta-vi-radios/diagram.png)](https://gitdiagram.com/fernius07/gta-vi-radios?utm_source=readme&utm_medium=picture)

```text
.github/
  workflows/
    ci.yml                Typecheck and build pipeline on main
    osv-scanner.yml       Dependency vulnerability scanning
public/
  covers/                 Station cover artwork (.webp / .jpg)
  favicon.webp
  gta6-logo.webp
src/
  components/
    DialView.tsx          Horizontal station wheel with touch swipe
    HeroBanner.tsx        Active station banner (desktop & mobile)
    MarqueeText.tsx       Overflowing text ticker backed by ResizeObserver
    MobileNav.tsx         Bottom navigation bar on mobile
    PlayerBar.tsx         Desktop footer player and mobile mini-player
    Sidebar.tsx           Desktop sidebar / mobile drawer and station list
    StationArtwork.tsx    Size-preset cover renderer and equalizer bars
    StationCard.tsx       Station grid card
  data/
    stations.ts           Station definitions, genres, colors, and URLs
    stationsEn.ts         English station metadata overrides
    tracklists.ts         Timestamped tracklists for music stations
  hooks/
    useRadioPlayer.ts     Audio element, live sync loop, Media Session
  lib/
    antiInspect.ts        Production context-menu and shortcut guard
    fmStatic.ts           Web Audio API FM tuning burst generator
    i18n.ts               ES/EN dictionaries and language persistence
    mediaArtwork.ts       Offscreen 512x512 PNG generator for Media Session
    radioEngine.ts        Session state, live offset math, track lookup
  App.tsx                 Root state, filtering, tabs, keyboard shortcuts
  index.css               Tailwind v4, graphite tokens, keyframes
  main.tsx                App entry point and Vercel Analytics
vite.config.ts            HTTP Range local plugin, chunking, obfuscator
vercel.json               Security headers and SPA rewrites
```

## Local Setup

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Audio MP3 files are omitted from Git. For local playback:
1. Create a `local-audio/` folder at the repository root.
2. Add each station MP3 named after its `audioFile` slug (for example `local-audio/flash-fm.mp3`).
3. Leave `VITE_AUDIO_BASE_URL` unset in local `.env` so `getAudioUrl()` resolves to `/audio/<slug>.mp3` via `localAudioPlugin`.

In production, deploy the MP3 files to Cloudflare R2 (or any S3-compatible host supporting `Range` requests and CORS) and set `VITE_AUDIO_BASE_URL` without a trailing slash (see `.env.example`).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server on port 5173 |
| `npm run typecheck` | Run TypeScript type checking (`tsc -b`) |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview `dist/` with local `/audio/` Range support |

## Documentation

| Page | Topics |
|---|---|
| [Home](https://github.com/Fernius07/GTA-VI-Radios/wiki/Home) | Overview and architecture map |
| [Getting Started](https://github.com/Fernius07/GTA-VI-Radios/wiki/Getting-Started) | Scripts, TypeScript settings, and audio setup |
| [Radio Engine](https://github.com/Fernius07/GTA-VI-Radios/wiki/Radio-Engine) | Session persistence, modulo timing, and track lookup |
| [useRadioPlayer Controller](https://github.com/Fernius07/GTA-VI-Radios/wiki/useRadioPlayer-Controller) | Audio lifecycle, Media Session canvas, and FM static |
| [Dial View](https://github.com/Fernius07/GTA-VI-Radios/wiki/Dial-View) | Shortest-arc wheel geometry, CSS variables, and swipe |
| [Build and Deployment](https://github.com/Fernius07/GTA-VI-Radios/wiki/Build-and-Deployment) | Vite plugins, R2 CORS policy, Vercel, and CI workflows |

## Tech Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Lucide Icons, `@vercel/analytics`, `javascript-obfuscator`, Cloudflare R2, and Vercel.

## License

Licensed under [GPL-3.0](LICENSE). Fan-made project; Grand Theft Auto, GTA VI, and related trademarks belong to Rockstar Games.
