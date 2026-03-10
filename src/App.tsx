import { useEffect, useState } from "react";
import { Toolbar } from "./components/operator/Toolbar";
import { ServicePlaylist } from "./components/operator/ServicePlaylist";
import { SlideGrid } from "./components/operator/SlideGrid";
import { OutputPreview } from "./components/operator/OutputPreview";
import { ResourcePanel } from "./components/operator/ResourcePanel";
import { SongEditor } from "./components/operator/SongEditor";
import { DisplayManager } from "./components/operator/DisplayManager";
import { CountdownControl } from "./components/operator/CountdownControl";
import { useLibraryStore } from "./stores/libraryStore";
import { usePlaylistStore } from "./stores/playlistStore";
import { useBibleStore } from "./stores/bibleStore";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { createDefaultScenes } from "./db/sceneRepository";
import { closeAllProjectionWindows } from "./ipc/windowManager";

type ModalView = "none" | "song-editor" | "display-manager";

export default function App() {
  const [modalView, setModalView] = useState<ModalView>("none");
  const [editSongId, setEditSongId] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const loadSongs = useLibraryStore((s) => s.loadSongs);
  const loadMedia = useLibraryStore((s) => s.loadMedia);
  const loadPlaylists = usePlaylistStore((s) => s.loadPlaylists);
  const loadVersions = useBibleStore((s) => s.loadVersions);

  useKeyboardShortcuts();

  // Disable default browser context menu
  useEffect(() => {
    const handler = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", handler);
    return () => document.removeEventListener("contextmenu", handler);
  }, []);

  // Initialize data on mount
  useEffect(() => {
    async function init() {
      try {
        console.log("[App] Initializing database...");
        await createDefaultScenes();
        console.log("[App] Default scenes created");
        await loadSongs();
        console.log("[App] Songs loaded");
        await loadMedia();
        console.log("[App] Media loaded");
        await loadPlaylists();
        console.log("[App] Playlists loaded");
        await loadVersions();
        console.log("[App] Bible versions loaded");
        setReady(true);
      } catch (err) {
        console.error("[App] Init failed:", err);
        setInitError(err instanceof Error ? err.message : String(err));
      }
    }
    init();

    return () => {
      closeAllProjectionWindows();
    };
  }, [loadSongs, loadMedia, loadPlaylists, loadVersions]);

  const handleEditSong = (songId: string) => {
    setEditSongId(songId);
    setModalView("song-editor");
  };

  const handleCloseSongEditor = () => {
    setModalView("none");
    setEditSongId(null);
  };

  if (initError) {
    const isTauriMissing =
      initError.includes("invoke") || initError.includes("__TAURI");
    return (
      <div
        style={{
          padding: 48,
          color: "#ff6b6b",
          backgroundColor: "#1a1a2e",
          height: "100vh",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
          display: "flex",
          flexDirection: "column" as const,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ maxWidth: 560 }}>
          <h1 style={{ fontSize: 20, marginBottom: 16, fontWeight: 600 }}>
            Startup Error
          </h1>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              color: "#eaeaea",
              fontSize: 13,
              lineHeight: 1.6,
              background: "#0f0f1e",
              padding: 16,
              borderRadius: 8,
            }}
          >
            {initError}
          </pre>
          {isTauriMissing ? (
            <p
              style={{
                marginTop: 16,
                color: "#a0a0a0",
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              This app must be run inside the Tauri desktop window, not in a
              browser.
              <br />
              Run{" "}
              <code
                style={{
                  color: "#e94560",
                  background: "#0f0f1e",
                  padding: "2px 6px",
                  borderRadius: 4,
                }}
              >
                npm run tauri dev
              </code>{" "}
              and use the window that opens automatically.
            </p>
          ) : (
            <p style={{ marginTop: 16, color: "#a0a0a0", fontSize: 13 }}>
              Check the developer console (Ctrl+Shift+I) for details.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          backgroundColor: "#1a1a2e",
          color: "#eaeaea",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#e94560",
              marginBottom: 12,
              letterSpacing: -0.5,
            }}
          >
            Vision Presenter
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                border: "2px solid #e94560",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span style={{ fontSize: 13, color: "#a0a0a0" }}>Loading...</span>
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden select-none bg-[var(--bg-primary)]">
      {/* Toolbar */}
      <Toolbar
        onOpenSongEditor={() => { setEditSongId(null); setModalView("song-editor"); }}
        onOpenDisplayManager={() => setModalView("display-manager")}
      />

      {/* Main content area — EasyWorship-style layout */}
      <div className="flex flex-1 min-h-0">
        {/* Left: Service Playlist */}
        <div className="w-56 shrink-0 border-r border-[var(--border)] flex flex-col bg-[var(--bg-secondary)]/50">
          <ServicePlaylist onEditSong={handleEditSong} />
        </div>

        {/* Center: Split vertically — Slides on top, Resource tabs on bottom */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top: Slide Grid / Preview */}
          <div className="flex-1 min-h-0 flex flex-col border-b border-[var(--border)]">
            <SlideGrid />
          </div>

          {/* Bottom: Resource Panel (Songs / Media / Bible tabs) */}
          <div className="h-[280px] shrink-0">
            <ResourcePanel onEditSong={handleEditSong} />
          </div>
        </div>

        {/* Right: Output Preview + Timer */}
        <div className="w-72 shrink-0 border-l border-[var(--border)] flex flex-col">
          <OutputPreview />
          <div className="border-t border-[var(--border)]">
            <CountdownControl />
          </div>
        </div>
      </div>

      {/* Modal overlays */}
      {modalView === "song-editor" && (
        <SongEditor onClose={handleCloseSongEditor} editSongId={editSongId} />
      )}
      {modalView === "display-manager" && (
        <DisplayManager onClose={() => setModalView("none")} />
      )}
    </div>
  );
}
