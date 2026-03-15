import { create } from 'zustand';
import { emit } from '@tauri-apps/api/event';
import { withSync } from './syncMiddleware';
import { EVENTS } from '../ipc/events';
import type { ResolvedScene, Slide } from '../types';

export interface PresentationState {
  // Live state (synced to projection)
  activeScene: ResolvedScene | null;
  activeSlideIndex: number;
  isBlackout: boolean;
  isFrozen: boolean;
  transitionType: 'cut' | 'crossfade';
  transitionDuration: number;

  // Operator-only state
  slides: Slide[];
  previewSlideIndex: number;
  activePlaylistItemId: string | null;

  // Actions
  setSlides: (slides: Slide[]) => void;
  goLive: (slideIndex: number, scene: ResolvedScene) => void;
  nextSlide: () => void;
  prevSlide: () => void;
  setPreviewSlide: (index: number) => void;
  setBlackout: (on: boolean) => void;
  setFrozen: (on: boolean) => void;
  setActivePlaylistItem: (id: string | null) => void;
  setTransition: (type: 'cut' | 'crossfade', durationMs?: number) => void;
  clearOutput: () => void;
}

export const usePresentationStore = create<PresentationState>()(
  withSync(
    EVENTS.PRESENTATION_SYNC,
    ['activeScene', 'activeSlideIndex', 'isBlackout', 'isFrozen', 'transitionType', 'transitionDuration'],
    (set, get) => ({
      activeScene: null,
      activeSlideIndex: 0,
      isBlackout: false,
      isFrozen: false,
      transitionType: 'crossfade',
      transitionDuration: 500,
      slides: [],
      previewSlideIndex: 0,
      activePlaylistItemId: null,

      setSlides: (slides) => set({ slides, previewSlideIndex: 0 }),

      goLive: (slideIndex, scene) => {
        set({
          activeSlideIndex: slideIndex,
          activeScene: scene,
          previewSlideIndex: slideIndex,
          isBlackout: false,
        });
      },

      nextSlide: () => {
        const { activeSlideIndex, slides, activeScene } = get();
        if (!activeScene || slides.length === 0) return;
        const nextIndex = Math.min(activeSlideIndex + 1, slides.length - 1);
        if (nextIndex === activeSlideIndex) return;

        const nextSlide = slides[nextIndex];
        const updatedScene: ResolvedScene = {
          ...activeScene,
          lyrics: activeScene.lyrics
            ? { ...activeScene.lyrics, text: nextSlide.text }
            : null,
        };

        set({
          activeSlideIndex: nextIndex,
          activeScene: updatedScene,
          previewSlideIndex: nextIndex,
        });
      },

      prevSlide: () => {
        const { activeSlideIndex, slides, activeScene } = get();
        if (!activeScene || slides.length === 0) return;
        const prevIndex = Math.max(activeSlideIndex - 1, 0);
        if (prevIndex === activeSlideIndex) return;

        const prevSlide = slides[prevIndex];
        const updatedScene: ResolvedScene = {
          ...activeScene,
          lyrics: activeScene.lyrics
            ? { ...activeScene.lyrics, text: prevSlide.text }
            : null,
        };

        set({
          activeSlideIndex: prevIndex,
          activeScene: updatedScene,
          previewSlideIndex: prevIndex,
        });
      },

      setPreviewSlide: (index) => set({ previewSlideIndex: index }),

      setBlackout: (on) => set({ isBlackout: on }),

      setFrozen: (on) => set({ isFrozen: on }),

      setActivePlaylistItem: (id) => set({ activePlaylistItemId: id }),

      setTransition: (type, durationMs) =>
        set({
          transitionType: type,
          transitionDuration: durationMs ?? (type === 'cut' ? 0 : 500),
        }),

      clearOutput: () =>
        set({
          activeScene: null,
          activeSlideIndex: 0,
          isBlackout: false,
        }),
    })
  )
);

/**
 * Re-emit current presentation state to all windows.
 * Call this after opening a new projection window so it receives the current scene.
 */
export function resyncProjections(): void {
  const state = usePresentationStore.getState();
  emit(EVENTS.PRESENTATION_SYNC, {
    activeScene: state.activeScene,
    activeSlideIndex: state.activeSlideIndex,
    isBlackout: state.isBlackout,
    isFrozen: state.isFrozen,
    transitionType: state.transitionType,
    transitionDuration: state.transitionDuration,
  }).catch((err) => {
    console.warn('[resyncProjections] Failed:', err);
  });
}
