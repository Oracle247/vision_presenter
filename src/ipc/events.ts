import type { ResolvedScene } from '../types';

export const EVENTS = {
  PRESENTATION_SYNC: 'presentation:sync',
  TIMER_SYNC: 'timer:sync',
  BLACKOUT: 'presentation:blackout',
} as const;

export interface PresentationSyncPayload {
  activeScene: ResolvedScene | null;
  activeSlideIndex: number;
  isBlackout: boolean;
  isFrozen: boolean;
  transitionType: 'cut' | 'crossfade';
  transitionDuration: number;
}

export interface TimerSyncPayload {
  remainingMs: number;
  isRunning: boolean;
  label: string;
}
