import { useEffect } from 'react';
import { listenEvent } from '../ipc/eventBus';
import { EVENTS } from '../ipc/events';
import type { ProjectionRenderer } from '../engine/ProjectionRenderer';

/**
 * Hook for projection windows.
 * Listens for state sync events from the operator and applies them to the renderer.
 */
export function useProjectionSync(renderer: ProjectionRenderer | null): void {
  useEffect(() => {
    if (!renderer) return;

    const unlistenFns: Promise<() => void>[] = [];

    // Presentation sync
    unlistenFns.push(
      listenEvent(EVENTS.PRESENTATION_SYNC, async (payload) => {
        if (payload.isBlackout) {
          renderer.setBlackout(true);
        } else {
          renderer.setBlackout(false);
          await renderer.applyScene(payload.activeScene);
        }
      })
    );

    // Timer sync
    unlistenFns.push(
      listenEvent(EVENTS.TIMER_SYNC, (payload) => {
        renderer.updateTimer(payload.remainingMs, payload.isRunning);
      })
    );

    // Blackout
    unlistenFns.push(
      listenEvent(EVENTS.BLACKOUT, (payload) => {
        renderer.setBlackout(payload.isBlackout);
      })
    );

    return () => {
      unlistenFns.forEach((p) => p.then((fn) => fn()));
    };
  }, [renderer]);
}
