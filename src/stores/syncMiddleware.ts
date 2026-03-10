import { emit } from '@tauri-apps/api/event';
import type { StateCreator } from 'zustand';

/**
 * Zustand middleware that broadcasts specified state fields to all Tauri windows
 * whenever state changes. Used in the operator window so projection windows
 * receive state updates.
 */
export function withSync<T extends object>(
  channel: string,
  pickFields: (keyof T)[],
  creator: StateCreator<T>
): StateCreator<T> {
  return (set, get, api) => {
    // Subscribe to all state changes and broadcast picked fields
    api.subscribe(() => {
      const state = api.getState();
      const payload: Record<string, unknown> = {};
      for (const key of pickFields) {
        payload[key as string] = state[key];
      }
      emit(channel, payload).catch((err) => {
        console.warn(`[Sync] Failed to emit ${channel}:`, err);
      });
    });

    return creator(set, get, api);
  };
}
