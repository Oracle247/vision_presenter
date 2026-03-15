import { useEffect, useRef, useState, useCallback } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { usePresentationStore, resyncProjections } from '../../stores/presentationStore';
import { useThemeStore } from '../../stores/themeStore';
import { useLibraryStore } from '../../stores/libraryStore';
import { PreviewRenderer } from '../../engine/PreviewRenderer';
import { openFloatingPreview, closeFloatingPreview, isFloatingPreviewOpen } from '../../ipc/windowManager';

export function OutputPreview() {
  const liveCanvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<PreviewRenderer | null>(null);
  const [rendererReady, setRendererReady] = useState(false);
  const [floatingOpen, setFloatingOpen] = useState(false);

  const activeScene = usePresentationStore((s) => s.activeScene);
  const isBlackout = usePresentationStore((s) => s.isBlackout);
  const slides = usePresentationStore((s) => s.slides);
  const activeSlideIndex = usePresentationStore((s) => s.activeSlideIndex);

  const activeScriptureThemeId = useThemeStore((s) => s.activeScriptureThemeId);
  const activeSongThemeId = useThemeStore((s) => s.activeSongThemeId);
  const themes = useThemeStore((s) => s.themes);
  const media = useLibraryStore((s) => s.media);

  const hasLiveContent = activeScene !== null && !isBlackout;
  const nextSlide = slides.length > 0 ? slides[activeSlideIndex + 1] : undefined;

  // Determine theme based on content type
  const isScriptureContent = slides.length > 0 && slides[0]?.sectionTag === 'scripture';
  const contentThemeId = isScriptureContent
    ? (activeScriptureThemeId || activeSongThemeId)
    : (activeSongThemeId || activeScriptureThemeId);
  const contentTheme = contentThemeId ? themes.find((t) => t.id === contentThemeId) : null;

  // Next Up theme (only when live)
  const nextUpTheme = hasLiveContent ? contentTheme : null;
  const nextUpBgAsset = nextUpTheme?.backgroundAssetId
    ? media.find((m) => m.id === nextUpTheme.backgroundAssetId)
    : null;

  // Initialize PixiJS renderer
  useEffect(() => {
    const canvas = liveCanvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    const renderer = new PreviewRenderer();
    renderer.init(canvas, 384, 216).then(() => {
      if (cancelled) {
        renderer.destroy();
      } else {
        rendererRef.current = renderer;
        setRendererReady(true);
      }
    }).catch((err) => {
      console.error('[OutputPreview] PixiJS init failed:', err);
    });

    return () => {
      cancelled = true;
      setRendererReady(false);
      if (rendererRef.current) {
        rendererRef.current.destroy();
        rendererRef.current = null;
      }
    };
  }, []);

  // Apply scene to PixiJS renderer
  useEffect(() => {
    if (!rendererReady) return;
    const renderer = rendererRef.current;
    if (!renderer) return;

    if (isBlackout || !activeScene) {
      renderer.applyScene(null).catch((err) => {
        console.warn('[OutputPreview] Clear scene error:', err);
      });
    } else {
      renderer.applyScene(activeScene).catch((err) => {
        console.warn('[OutputPreview] Apply scene error:', err);
      });
    }
  }, [rendererReady, activeScene, isBlackout]);

  const handleToggleFloating = useCallback(async () => {
    if (isFloatingPreviewOpen()) {
      await closeFloatingPreview();
      setFloatingOpen(false);
    } else {
      await openFloatingPreview();
      setFloatingOpen(true);
      // Re-emit current state so the new window receives it
      setTimeout(() => resyncProjections(), 500);
    }
  }, []);

  // Live scene data for HTML fallback
  const liveLyrics = hasLiveContent ? activeScene?.lyrics : null;
  const liveBgSrc = hasLiveContent && activeScene?.background?.src ? activeScene.background.src : null;
  const liveBgColor = hasLiveContent
    ? (activeScene?.background?.color || contentTheme?.backgroundColor || '#000')
    : '#000';
  const liveBgIsVideo = hasLiveContent && activeScene?.background?.type === 'video';

  return (
    <div className="flex flex-col p-2.5 gap-2.5">
      {/* Live output */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest">
            Live Output
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleToggleFloating}
              className={`text-[9px] px-1.5 py-0.5 rounded font-medium transition-colors ${
                floatingOpen
                  ? 'bg-green-600 text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--accent)] hover:text-white'
              }`}
              title={floatingOpen ? 'Close floating output window' : 'Open output in a floating window on this screen'}
            >
              {floatingOpen ? 'Window Open' : 'Show Output'}
            </button>
            {hasLiveContent && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-bold">
                LIVE
              </span>
            )}
          </div>
        </div>
        <div
          className="aspect-video rounded-lg overflow-hidden border border-[var(--border)] relative"
          style={{ backgroundColor: liveBgColor }}
        >
          {/* HTML fallback layer (behind canvas) */}
          {liveBgSrc && !liveBgIsVideo && (
            <img src={liveBgSrc} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )}
          {liveBgSrc && liveBgIsVideo && (
            <video src={liveBgSrc} className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline />
          )}
          {liveLyrics && liveLyrics.text && (
            <div
              className="absolute inset-0 flex p-3 z-[1]"
              style={{
                alignItems: liveLyrics.verticalAlign === 'top' ? 'flex-start' : liveLyrics.verticalAlign === 'bottom' ? 'flex-end' : 'center',
                justifyContent: liveLyrics.align === 'left' ? 'flex-start' : liveLyrics.align === 'right' ? 'flex-end' : 'center',
              }}
            >
              <p
                className="leading-snug"
                style={{
                  fontFamily: liveLyrics.fontFamily,
                  fontSize: Math.min(liveLyrics.fontSize * 0.18, 14),
                  color: liveLyrics.color,
                  textAlign: liveLyrics.align,
                  textShadow: liveLyrics.dropShadow
                    ? `1px 1px ${liveLyrics.shadowBlur * 0.3}px ${liveLyrics.shadowColor}`
                    : 'none',
                }}
              >
                {liveLyrics.text}
              </p>
            </div>
          )}
          {/* PixiJS canvas on top — when rendering works, it covers the HTML fallback */}
          <canvas
            ref={liveCanvasRef}
            className="absolute inset-0 w-full h-full z-[2]"
          />
          {/* Blackout overlay */}
          {isBlackout && activeScene && (
            <div className="absolute inset-0 bg-black z-[3] flex items-center justify-center">
              <span className="text-[10px] text-white/30 uppercase tracking-widest">Blackout</span>
            </div>
          )}
        </div>
      </div>

      {/* Next slide preview */}
      <div>
        <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-1 block">
          Next Up
        </span>
        <div
          className="aspect-video rounded-lg overflow-hidden border border-[var(--border)] relative"
          style={{ backgroundColor: nextUpTheme?.backgroundColor || '#000' }}
        >
          {nextUpBgAsset && (
            <img
              src={convertFileSrc(nextUpBgAsset.filePath)}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div
            className="absolute inset-0 flex p-3"
            style={{
              alignItems: nextUpTheme?.verticalAlign === 'top' ? 'flex-start' : nextUpTheme?.verticalAlign === 'bottom' ? 'flex-end' : 'center',
              justifyContent: nextUpTheme?.textAlign === 'left' ? 'flex-start' : nextUpTheme?.textAlign === 'right' ? 'flex-end' : 'center',
            }}
          >
            {nextSlide && (
              <p
                className="leading-snug"
                style={{
                  fontFamily: nextUpTheme?.fontFamily || 'Arial',
                  fontSize: Math.min((nextUpTheme?.fontSize || 48) * 0.18, 14),
                  color: nextUpTheme?.fontColor || '#fff',
                  textAlign: nextUpTheme?.textAlign || 'center',
                  textShadow: nextUpTheme?.dropShadow
                    ? `1px 1px ${(nextUpTheme.shadowBlur || 4) * 0.3}px ${nextUpTheme.shadowColor || '#000'}`
                    : 'none',
                }}
              >
                {nextSlide.text}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
