# Vision Presenter

High-performance church presentation software built with Tauri, React, TypeScript, and PixiJS.

Designed for live church services running 4-6 hours with GPU-accelerated rendering and multi-display output.

## Architecture Overview

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Desktop Shell | Tauri v2 | Native windows, file system, multi-display |
| Frontend | React + TypeScript | Operator UI |
| Styling | TailwindCSS v4 | Utility-first CSS |
| State | Zustand v5 | Global state + cross-window sync |
| Rendering | PixiJS v8 (WebGL) | GPU-accelerated slide rendering |
| Database | SQLite (tauri-plugin-sql) | Local song/media/playlist storage |

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    TAURI PROCESS                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Operator    │  │  Projection  │  │  Projection  │  │
│  │   Window      │  │  Window 1    │  │  Window 2    │  │
│  │              │  │              │  │              │  │
│  │  React UI    │  │  PixiJS      │  │  PixiJS      │  │
│  │  + Zustand   │──│  WebGL       │  │  WebGL       │  │
│  │  + Preview   │  │  Renderer    │  │  Renderer    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │    Tauri Events  │                 │          │
│         └──────────────────┴─────────────────┘          │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │            Rust Backend                           │   │
│  │  SQLite DB │ Monitor Detection │ Media Import     │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Operator** is the single source of truth
2. User actions update Zustand stores in the operator window
3. Sync middleware broadcasts state changes via Tauri events
4. Projection windows receive events and update their PixiJS renderers
5. Each projection window has its own WebGL context (browser requirement)

### Scene Composition (OBS-like)

Each scene is a stack of layers rendered in order:

```
z=3  OverlayLayer   → Timer, logo watermark
z=2  LyricsLayer    → Song text with formatting
z=1  MediaLayer     → Supplementary images/video
z=0  BackgroundLayer → Solid color, image, or video loop
```

Three default scenes are created:
- **Projector**: Background + Lyrics
- **Stage Monitor**: Background + Lyrics + Timer overlay
- **Timer Only**: Background + Large timer

## Project Structure

```
src/
├── main.tsx                 # Operator window entry point
├── projection.tsx           # Projection window entry point
├── App.tsx                  # Operator app root
├── ProjectionApp.tsx        # Projection app (canvas + sync)
├── styles.css               # Global styles + Tailwind
│
├── components/operator/     # Operator UI
│   ├── Toolbar.tsx          # Top bar (Go Live, Blackout, etc.)
│   ├── ServicePlaylist.tsx  # Left panel: service order
│   ├── SlideGrid.tsx        # Center: slide thumbnails
│   ├── OutputPreview.tsx    # Right: live/next preview
│   ├── SongEditor.tsx       # Modal: add/edit songs
│   ├── MediaLibrary.tsx     # Modal: import media
│   ├── DisplayManager.tsx   # Modal: configure outputs
│   └── CountdownControl.tsx # Timer controls
│
├── engine/                  # PixiJS rendering engine
│   ├── ProjectionRenderer.ts    # Full-size renderer
│   ├── PreviewRenderer.ts       # Scaled preview renderer
│   └── layers/
│       ├── LayerManager.ts      # Scene composition orchestrator
│       ├── BackgroundLayer.ts   # Solid/image/video backgrounds
│       ├── LyricsLayer.ts       # Text rendering with formatting
│       ├── MediaLayer.ts        # Image/video content
│       └── OverlayLayer.ts      # Timer + logo overlays
│
├── stores/                  # Zustand state management
│   ├── presentationStore.ts # Active scene, slides, blackout
│   ├── playlistStore.ts     # Service playlist items
│   ├── libraryStore.ts      # Songs + media library
│   ├── timerStore.ts        # Countdown timer
│   ├── displayStore.ts      # Monitor configuration
│   └── syncMiddleware.ts    # Cross-window state sync
│
├── ipc/                     # Tauri inter-process communication
│   ├── eventBus.ts          # Type-safe emit/listen wrappers
│   ├── events.ts            # Event names + payload types
│   └── windowManager.ts     # Projection window lifecycle
│
├── db/                      # SQLite database layer
│   ├── database.ts          # Connection + migrations
│   ├── songRepository.ts    # Song CRUD
│   ├── mediaRepository.ts   # Media asset CRUD
│   ├── playlistRepository.ts # Playlist CRUD
│   └── sceneRepository.ts   # Scene template CRUD
│
├── hooks/                   # React hooks
│   ├── useProjectionSync.ts # Sync state to projection renderer
│   ├── usePreloader.ts      # Preload upcoming textures
│   └── useKeyboardShortcuts.ts
│
├── types/                   # TypeScript definitions
│   ├── song.ts, media.ts, scene.ts, playlist.ts, slide.ts, display.ts
│   └── index.ts
│
└── utils/
    ├── lyricParser.ts       # Parse [Verse 1]/[Chorus] sections
    └── formatting.ts        # Time formatting helpers

src-tauri/
├── src/
│   ├── main.rs              # Entry point
│   ├── lib.rs               # Plugin + command registration
│   └── commands/
│       ├── display.rs       # Monitor enumeration
│       └── media.rs         # File import to app data
├── capabilities/
│   ├── operator.json        # Full permissions
│   └── projection.json      # Events only
├── tauri.conf.json
└── Cargo.toml
```

## Database Schema

| Table | Purpose |
|-------|---------|
| `songs` | Song metadata + raw lyrics with section markers |
| `song_arrangements` | Section ordering per song |
| `media_assets` | Imported images, videos, backgrounds |
| `scene_templates` | Layer composition definitions (JSON) |
| `playlists` | Service schedules |
| `playlist_items` | Ordered items within a playlist |
| `app_settings` | Key-value configuration |

Song lyrics use section markers: `[Verse 1]`, `[Chorus]`, `[Bridge]`, etc.

## Performance Design

### Long-Running Stability (4-6 hours)

- **TextureCache**: Reference-counted LRU cache (max 100 textures), evicts unused entries
- **Preloader**: Loads textures for current + next 2 playlist items; releases textures 5+ positions behind
- **Video cleanup**: Pauses and clears `src` on unused `<video>` elements to release decoder resources
- **Object reuse**: Text/Sprite objects are updated in-place rather than destroyed/recreated
- **Periodic GC**: Every 30 minutes, proactive texture cache cleanup
- **Event listener cleanup**: All Tauri `listen()` calls cleaned up via React `useEffect` return

### Rendering Performance

- PixiJS v8 WebGL rendering (GPU-accelerated)
- Flat scene graph (4 containers, not a deep tree)
- Only re-render layers that change (lyrics update doesn't re-render background)
- `requestAnimationFrame` via PixiJS ticker
- Background video uses `HTMLVideoElement` (hardware-decoded by WebView2/Chromium)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| → / ↓ / PageDown | Next slide |
| ← / ↑ / PageUp | Previous slide |
| F5 | Toggle blackout |
| Escape | Clear output |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Rust](https://rustup.rs/) (stable toolchain)
- [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) with C++ workload (Windows)

### Development

```bash
npm install
npm run tauri dev
```

### Production Build

```bash
npm run tauri build
```

## Operator UI Layout

```
┌──────────────────────────────────────┐
│  Toolbar (Go Live, Blackout, Timer)  │
├──────┬───────────────┬───────────────┤
│ Play │  Slide Grid   │   Preview     │
│ list │  ┌──┐ ┌──┐    │   ┌────────┐  │
│      │  └──┘ └──┘    │   │  Live  │  │
│ Song1│  ┌──┐ ┌──┐    │   ├────────┤  │
│ Song2│  └──┘ └──┘    │   │  Next  │  │
│ Read │               │   └────────┘  │
│      │               ├───────────────┤
│      │               │  Timer Ctrl   │
└──────┴───────────────┴───────────────┘
```

## Future Extensibility

The architecture supports adding:
- Bible verse search and display
- Remote control via mobile (Tauri + WebSocket)
- NDI output for video routing
- OBS integration via WebSocket
- DMX lighting triggers
- Stage display with notes
- CCLI reporting
