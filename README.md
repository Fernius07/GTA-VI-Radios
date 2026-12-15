# GTA VI Radios

Web radio player with 25 stations inspired by GTA VI and Leonida. Each station runs on a shared clock anchored in `localStorage`, so closing the tab and coming back later drops you further ahead in the broadcast, like turning on a real car radio.

Live app: [gta-vi-radios.vercel.app](https://gta-vi-radios.vercel.app)
Documentation: [Project Wiki](https://github.com/Fernius07/GTA-VI-Radios/wiki)

## How it works

On the first visit, the app generates a timestamp (`anchorTimestamp`) and a random starting offset for each of the 25 stations inside `gta6_radio_live_session_v1`. Playback positions are computed client-side as `(elapsedSeconds + offset) % duration`. Audio files are large MP3s (roughly 7.3 GB total across all 25 stations), streamed over HTTP `206 Partial Content` byte ranges so seeking to the live position starts immediately without downloading the whole file.

Music stations map the current broadcast timestamp to timestamped tracklists in `src/data/tracklists.ts` to show the active track and artist in the UI and browser tab title. Talk and podcast stations skip track metadata and display station details instead.

## Features

- **Two views:** a library/grid layout (`Explore` and `Your Favorites`) and a horizontal wheel tuner (`GTA Dial Mode`) with arrow controls and touch swipe support.
- **Persistent controls:** responsive `PlayerBar` (3-column desktop footer and compact mobile mini-player) plus mobile bottom navigation (`MobileNav`).
- **Lock screen and CarPlay:** integrates with the Media Session API and renders an opaque 512x512 PNG cover in `<canvas>` (`src/lib/mediaArtwork.ts`) so station art and track titles show properly on iOS lock screens, Android, CarPlay, and Bluetooth head units.
- **FM static burst:** optional Web Audio API static effect when changing stations, toggled with the `FM` button in the player bar.
- **Bilingual UI (ES/EN):** UI copy and station descriptions support Spanish and English via `src/lib/i18n.ts` and `src/data/stationsEn.ts`, detected from `navigator.language` on first load.
- **Search and filters:** filter stations by genre category or search across names, hosts, taglines, descriptions, frequencies, and style tags.

### Keyboard shortcuts

Shortcuts are handled in `src/App.tsx` and ignored while typing inside inputs, textareas, or editable elements.

| Key | Action |
|---|---|
| `Space` | Play or pause |
| `ArrowRight` | Next station |
| `ArrowLeft` | Previous station |
| `R` | Tune random station |
| `M` | Mute or unmute |

## Local setup

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Audio MP3 files are not stored in Git (the 25 files range from ~71 MB to ~690 MB each). During local development and `vite preview`, a Vite plugin (`localAudioPlugin` in `vite.config.ts`) serves `/audio/<slug>.mp3` from `./local-audio/` with `Accept-Ranges: bytes` support. Place each station's MP3 under `local-audio/` matching its `audioFile` slug (for example `local-audio/flash-fm.mp3`).

In production, audio streams from Cloudflare R2 by setting `VITE_AUDIO_BASE_URL` (with no trailing slash). See `.env.example` for the variable format, and [Build and Deployment](https://github.com/Fernius07/GTA-VI-Radios/wiki/Build-and-Deployment) in the wiki for R2 CORS and Vercel configuration.

### Scripts

- `npm run dev` starts the Vite dev server on port 5173.
- `npm run build` runs `tsc -b` followed by `vite build`.
- `npm run preview` serves the built `dist/` folder with local audio range support.

## Project layout

```text
public/
  covers/                 Station covers (.webp / .jpg)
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
    StationArtwork.tsx    Cover artwork presets and active equalizer bars
    StationCard.tsx       Station grid card
  data/
    stations.ts           Station definitions, genres, colors, and URLs
    stationsEn.ts         English station translations
    tracklists.ts         Timestamped tracklists for music stations
  hooks/
    useRadioPlayer.ts     HTMLAudioElement, live sync loop, Media Session
  lib/
    antiInspect.ts        Production context-menu and shortcut guard
    fmStatic.ts           Web Audio API static burst generator
    i18n.ts               ES/EN UI dictionaries and language persistence
    mediaArtwork.ts       Offscreen 512x512 PNG generator for Media Session
    radioEngine.ts        Session state, live offset math, track lookup
  App.tsx                 Main layout, search/genre filtering, shortcuts
  index.css               Tailwind v4, theme variables, animations
  main.tsx                Entry point and Vercel Analytics
vite.config.ts            Range-serving plugin and Rollup/obfuscator config
vercel.json               Security headers and SPA rewrites
```

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Lucide Icons, `@vercel/analytics`, and `javascript-obfuscator` on production app chunks.
