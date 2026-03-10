import { useEffect, useRef, useState, useCallback } from 'react';
import { usePresentationStore } from '../../stores/presentationStore';
import { useTimerStore } from '../../stores/timerStore';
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
  const previewSlideIndex = usePresentationStore((s) => s.previewSlideIndex);
  const remainingMs = useTimerStore((s) => s.remainingMs);
  const isRunning = useTimerStore((s) => s.isRunning);

  // Initialize renderer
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

  // Apply scene to renderer
  const applyCurrentScene = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    if (isBlackout || !activeScene) {
      renderer.applyScene(null);
    } else {
      renderer.applyScene(activeScene);
    }
  }, [activeScene, isBlackout]);

  // Update preview when scene changes OR when renderer becomes ready
  useEffect(() => {
    if (rendererReady) applyCurrentScene();
  }, [rendererReady, applyCurrentScene]);

  // Update timer
  useEffect(() => {
    if (rendererReady) rendererRef.current?.updateTimer(remainingMs, isRunning);
  }, [remainingMs, isRunning, rendererReady]);

  const nextSlide = slides[previewSlideIndex + 1];

  const handleToggleFloating = useCallback(async () => {
    if (isFloatingPreviewOpen()) {
      await closeFloatingPreview();
      setFloatingOpen(false);
    } else {
      await openFloatingPreview();
      setFloatingOpen(true);
    }
  }, []);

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
            {activeScene && !isBlackout && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-bold">
                LIVE
              </span>
            )}
          </div>
        </div>
        <div className="aspect-video bg-black rounded-lg overflow-hidden border border-[var(--border)]">
          <canvas
            ref={liveCanvasRef}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Next slide preview */}
      <div>
        <span className="text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-widest mb-1 block">
          Next Up
        </span>
        <div className="aspect-video bg-black rounded-lg overflow-hidden border border-[var(--border)] flex items-center justify-center p-3">
          {nextSlide ? (
            <p className="text-white text-[11px] text-center leading-snug">
              {nextSlide.text}
            </p>
          ) : (
            <p className="text-[var(--text-secondary)] text-[10px]">End of slides</p>
          )}
        </div>
      </div>
    </div>
  );
}
