import { create } from 'zustand';
import { emitEvent } from '../ipc/eventBus';
import { EVENTS } from '../ipc/events';

export interface TimerState {
  durationMs: number;
  remainingMs: number;
  isRunning: boolean;
  label: string;

  start: (durationMs: number, label?: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  tick: () => void;
}

let timerFrameId: number | null = null;
let lastTickTime = 0;

function startTicking(store: ReturnType<typeof useTimerStore.getState>) {
  stopTicking();
  lastTickTime = performance.now();

  const frame = () => {
    store.tick();
    timerFrameId = requestAnimationFrame(frame);
  };
  timerFrameId = requestAnimationFrame(frame);
}

function stopTicking() {
  if (timerFrameId !== null) {
    cancelAnimationFrame(timerFrameId);
    timerFrameId = null;
  }
}

export const useTimerStore = create<TimerState>()((set, get) => ({
  durationMs: 0,
  remainingMs: 0,
  isRunning: false,
  label: '',

  start: (durationMs, label = 'Countdown') => {
    set({ durationMs, remainingMs: durationMs, isRunning: true, label });
    syncTimer(get());
    startTicking(get());
  },

  pause: () => {
    set({ isRunning: false });
    stopTicking();
    syncTimer(get());
  },

  resume: () => {
    const state = get();
    if (state.remainingMs <= 0) return;
    set({ isRunning: true });
    syncTimer(get());
    startTicking(get());
  },

  stop: () => {
    stopTicking();
    set({ isRunning: false, remainingMs: 0 });
    syncTimer(get());
  },

  tick: () => {
    const now = performance.now();
    const delta = now - lastTickTime;
    lastTickTime = now;

    const state = get();
    if (!state.isRunning) return;

    const newRemaining = Math.max(0, state.remainingMs - delta);
    set({ remainingMs: newRemaining });

    // Sync to projection every ~100ms to avoid flooding events
    if (Math.floor(newRemaining / 100) !== Math.floor(state.remainingMs / 100)) {
      syncTimer({ ...state, remainingMs: newRemaining });
    }

    // Auto-stop when done
    if (newRemaining <= 0) {
      set({ isRunning: false });
      stopTicking();
      syncTimer(get());
    }
  },
}));

function syncTimer(state: TimerState) {
  emitEvent(EVENTS.TIMER_SYNC, {
    remainingMs: state.remainingMs,
    isRunning: state.isRunning,
    label: state.label,
  }).catch(() => {});
}
