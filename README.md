# Silicon Mock

Screenshot generator for Silicon Interface — fake any conversation, frame it
in realistic device chrome, and export a native-resolution PNG for decks and
launch posts.

## Run

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

## What you control

- **Device**: iPhone, Android, iPad, Mac (native window), Windows (Chrome
  browser frame — the Windows build of the interface is the web app).
- **System chrome**: clock, date, battery level/charging/percent, network
  (5G/LTE/4G/wifi/none), signal strength, carrier text, Dynamic Island,
  punch-hole camera, home indicator, Android gesture vs 3-button nav,
  desktop backdrop (transparent/beige/graphite/dusk) and window shadow,
  browser tab title + URL.
- **People**: names, handles, carbon/silicon kind, avatars (initials tile or
  uploaded image) for both sides.
- **Conversation**: every message — direction, text or voice note (duration,
  waveform, transcription link), time label, read receipts; reorder freely.
  Composer can be empty (placeholder) or mid-typed.
- **Room list**: search text, team tabs, each sidebar room (name, preview,
  time, unread count, active highlight, voice-note preview).

Everything persists to localStorage; "reset everything to defaults" starts
over. **Export PNG** renders at true device resolution (e.g. iPhone
1179×2556, iPad 2732×2048).

## Implementation notes

- Design tokens are copied verbatim from `silicon-interface`'s `globals.css`
  (the flat beige/ink system — zero radius, hairline borders). The interface
  is re-created, not embedded, so every pixel is controllable.
- Device chrome is hand-drawn SVG/CSS — no images — so it stays crisp at any
  export scale. System chrome uses system fonts; the interface uses TikTok
  Sans + JetBrains Mono (Google Fonts).
- Export is `html-to-image` with `pixelRatio` set per device.
