import { useCallback, useState } from 'react';
import { usePresentationStore } from '../../stores/presentationStore';
import { ContextMenu } from '../shared/ContextMenu';
import type { ContextMenuItem } from '../shared/ContextMenu';
import type { ResolvedScene, LyricsConfig } from '../../types';

const defaultLyricsConfig: LyricsConfig = {
  text: '',
  fontFamily: 'Arial',
  fontSize: 64,
  color: '#ffffff',
  align: 'center',
  lineHeight: 80,
  dropShadow: true,
  shadowColor: '#000000',
  shadowBlur: 6,
  verticalAlign: 'center',
  padding: 60,
};

export function SlideGrid() {
  const slides = usePresentationStore((s) => s.slides);
  const activeSlideIndex = usePresentationStore((s) => s.activeSlideIndex);
  const previewSlideIndex = usePresentationStore((s) => s.previewSlideIndex);
  const setPreviewSlide = usePresentationStore((s) => s.setPreviewSlide);
  const goLive = usePresentationStore((s) => s.goLive);
  const activeScene = usePresentationStore((s) => s.activeScene);
  const clearOutput = usePresentationStore((s) => s.clearOutput);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; items: ContextMenuItem[] } | null>(null);

  const handleGoLive = useCallback(
    (index: number) => {
      const slide = slides[index];
      if (!slide) return;

      const scene: ResolvedScene = activeScene
        ? {
            ...activeScene,
            lyrics: activeScene.lyrics
              ? { ...activeScene.lyrics, text: slide.text }
              : { ...defaultLyricsConfig, text: slide.text },
          }
        : {
            background: { type: 'solid', color: '#000000' },
            media: null,
            lyrics: { ...defaultLyricsConfig, text: slide.text },
            overlay: null,
          };

      goLive(index, scene);
    },
    [slides, goLive, activeScene]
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
              className={`relative aspect-video bg-black rounded-lg overflow-hidden cursor-pointer border-2 transition-all hover:brightness-110 ${
                isLive
                  ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/25 ring-1 ring-[var(--accent)]/30'
                  : isPreview
                    ? 'border-blue-500/50'
                    : 'border-[var(--border)] hover:border-[var(--border)]/80'
              }`}
              onClick={() => setPreviewSlide(idx)}
              onDoubleClick={() => handleGoLive(idx)}
              onContextMenu={(e) => handleContextMenu(e, idx)}
            >
              {/* Slide content preview */}
              <div className="absolute inset-0 flex items-center justify-center p-3">
                <p className="text-white text-[11px] text-center leading-snug line-clamp-4">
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
