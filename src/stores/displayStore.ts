import { create } from 'zustand';
import type { MonitorInfo, DisplayAssignment } from '../types';
import { listMonitors } from '../ipc/windowManager';

export interface DisplayState {
  monitors: MonitorInfo[];
  assignments: DisplayAssignment[];

  refreshMonitors: () => Promise<void>;
  setAssignment: (monitorIndex: number, sceneId: string, label: string) => void;
  removeAssignment: (monitorIndex: number) => void;
}

export const useDisplayStore = create<DisplayState>()((set) => ({
  monitors: [],
  assignments: [],

  refreshMonitors: async () => {
    try {
      const monitors = await listMonitors();
      set({ monitors });
    } catch (err) {
      console.error('[Display] Failed to list monitors:', err);
    }
  },

  setAssignment: (monitorIndex, sceneId, label) => {
    set((state) => {
      const filtered = state.assignments.filter((a) => a.monitorIndex !== monitorIndex);
      return { assignments: [...filtered, { monitorIndex, sceneId, label }] };
    });
  },

  removeAssignment: (monitorIndex) => {
    set((state) => ({
      assignments: state.assignments.filter((a) => a.monitorIndex !== monitorIndex),
    }));
  },
}));
