import { useCallback, useState, useMemo } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { usePresentationStore } from '../../stores/presentationStore';
import { useThemeStore } from '../../stores/themeStore';
import { useLibraryStore } from '../../stores/libraryStore';
import { ContextMenu } from '../shared/ContextMenu';
import type { ContextMenuItem } from '../shared/ContextMenu';
import type { ResolvedScene } from '../../types';

export function SlideGrid() {
  const slides = usePresentationStore((s) => s.slides);
  const activeSlideIndex = usePresentationStore((s) => s.activeSlideIndex);
  const previewSlideIndex = usePresentationStore((s) => s.previewSlideIndex);
  const setPreviewSlide = usePresentationStore((s) => s.setPreviewSlide);
  const goLive = usePresentationStore((s) => s.goLive);
  const activeScene = usePresentationStore((s) => s.activeScene);
  const clearOutput = usePresentationStore((s) => s.clearOutput);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; items: ContextMenuItem[] } | null>(null);

  const { activeSongThemeId, activeScriptureThemeId, resolveThemeScene, themes } = useThemeStore();
  const media = useLibraryStore((s) => s.media);

  // Resolve the active theme for slide thumbnails based on content type
  const isScriptureContent = slides.length > 0 && slides[0]?.sectionTag === 'scripture';
  const activeThemeId = isScriptureContent
    ? (activeScriptureThemeId || activeSongThemeId)
    : (activeSongThemeId || activeScriptureThemeId);
  const activeTheme = useMemo(
    () => (activeThemeId ? themes.find((t) => t.id === activeThemeId) : null),
    [activeThemeId, themes]
  );
  const themeBgAsset = useMemo(
    () => (activeTheme?.backgroundAssetId ? media.find((m) => m.id === activeTheme.backgroundAssetId) : null),
    [activeTheme?.backgroundAssetId, media]
  );
  const themeBgSrc = useMemo(
    () => (themeBgAsset ? convertFileSrc(themeBgAsset.filePath) : null),
    [themeBgAsset]
  );

  const handleGoLive = useCallback(
    async (index: number) => {
      const slide = slides[index];
      if (!slide) return;

      let scene: ResolvedScene;
      if (activeScene) {
        // Preserve existing theme/background, just update text
        scene = {
          ...activeScene,
          lyrics: activeScene.lyrics
            ? { ...activeScene.lyrics, text: slide.text }
            : null,
        };
      } else {
        scene = await resolveThemeScene(activeSongThemeId, slide.text);
      }

      goLive(index, scene);
    },
    [slides, goLive, activeScene, activeSongThemeId, resolveThemeScene]
  );

  const handleContextMenu = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    const menuItems: ContextMenuItem[] = [
      { label: 'Go Live', onClick: () => handleGoLive(idx) },
      { label: 'Preview', onClick: () => setPreviewSlide(idx) },
      { label: 'separator', onClick: () => {}, separator: true },
      { label: 'Clear Output', onClick: () => clearOutput(), danger: true },
    ];
    setContextMenu({ x: e.clientX, y: e.clientY, items: menuItems });
  };

  if (slides.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-[var(--text-secondary)]">
        <div className="text-center px-8">
          <p className="text-sm mb-1">No slides loaded</p>
          <p className="text-xs text-[var(--text-secondary)]/60">Select a song from the playlist to view its slides</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-3 overflow-y-auto">
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-4 xl:grid-cols-5">
        {slides.map((slide, idx) => {
          const isLive = idx === activeSlideIndex && activeScene !== null;
          const isPreview = idx === previewSlideIndex;

          return (
            <div
              key={slide.id}
              className={`relative aspect-video rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:brightness-110 ${
                isLive
                  ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/25 ring-1 ring-[var(--accent)]/30'
                  : isPreview
                    ? 'border-blue-500/50'
                    : 'border-[var(--border)] hover:border-[var(--border)]/80'
              }`}
              style={{ backgroundColor: activeTheme?.backgroundColor || '#000' }}
              onClick={() => setPreviewSlide(idx)}
              onDoubleClick={() => handleGoLive(idx)}
              onContextMenu={(e) => handleContextMenu(e, idx)}
            >
              {/* Theme background */}
              {themeBgSrc && (
                <img
                  src={themeBgSrc}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
              )}
              {/* Slide content preview */}
              <div
                className="absolute inset-0 flex p-3"
                style={{
                  alignItems: activeTheme?.verticalAlign === 'top' ? 'flex-start' : activeTheme?.verticalAlign === 'bottom' ? 'flex-end' : 'center',
                  justifyContent: activeTheme?.textAlign === 'left' ? 'flex-start' : activeTheme?.textAlign === 'right' ? 'flex-end' : 'center',
                }}
              >
                <p
                  className="leading-snug line-clamp-4"
                  style={{
                    fontFamily: activeTheme?.fontFamily || 'Arial',
                    fontSize: Math.min((activeTheme?.fontSize || 48) * 0.16, 13),
                    color: activeTheme?.fontColor || '#fff',
                    textAlign: activeTheme?.textAlign || 'center',
                    textShadow: activeTheme?.dropShadow
                      ? `1px 1px ${(activeTheme.shadowBlur || 4) * 0.3}px ${activeTheme.shadowColor || '#000'}`
                      : 'none',
                  }}
                >
                  {slide.text}
                </p>
              </div>

              {/* Section label */}
              <div className="absolute top-1 left-1">
                <span className="text-[9px] px-1 py-0.5 rounded bg-black/60 text-[var(--text-secondary)]">
                  {slide.sectionLabel}
                </span>
              </div>

              {/* Slide number */}
              <div className="absolute bottom-1 right-1">
                <span className="text-[9px] px-1 py-0.5 rounded bg-black/60 text-[var(--text-secondary)] font-mono">
                  {idx + 1}
                </span>
              </div>

              {/* Live indicator */}
              {isLive && (
                <div className="absolute top-1 right-1">
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-bold tracking-wider">
                    LIVE
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}
