import { useEffect, useState } from 'react';
import { useDisplayStore } from '../../stores/displayStore';
import { openProjectionWindow, closeProjectionWindow } from '../../ipc/windowManager';
import { resyncProjections } from '../../stores/presentationStore';
import { getAllScenes } from '../../db/sceneRepository';
import type { SceneTemplate } from '../../types';

interface DisplayManagerProps {
  onClose: () => void;
}

export function DisplayManager({ onClose }: DisplayManagerProps) {
  const { monitors, assignments, refreshMonitors, setAssignment, removeAssignment } =
    useDisplayStore();
  const [scenes, setScenes] = useState<SceneTemplate[]>([]);
  const [activeOutputs, setActiveOutputs] = useState<Set<number>>(new Set());

  useEffect(() => {
    refreshMonitors();
    getAllScenes().then(setScenes);
  }, [refreshMonitors]);

  const handleToggleOutput = async (monitorIndex: number) => {
    if (activeOutputs.has(monitorIndex)) {
      await closeProjectionWindow(monitorIndex);
      setActiveOutputs((prev) => {
        const next = new Set(prev);
        next.delete(monitorIndex);
        return next;
      });
    } else {
      try {
        await openProjectionWindow(monitorIndex);
        setActiveOutputs((prev) => new Set(prev).add(monitorIndex));
        setTimeout(() => resyncProjections(), 500);
      } catch (err) {
        console.error('[DisplayManager] Failed to open projection:', err);
      }
    }
  };

  const handleSceneChange = (monitorIndex: number, sceneId: string) => {
    if (!sceneId) {
      removeAssignment(monitorIndex);
    } else {
      const scene = scenes.find((s) => s.id === sceneId);
      setAssignment(monitorIndex, sceneId, scene?.name || 'Output');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] w-[600px] max-h-[60vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h3 className="text-lg font-semibold">Display Configuration</h3>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-white text-xl">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {monitors.length === 0 ? (
            <div className="text-center text-[var(--text-secondary)] py-8">
              <p>No monitors detected.</p>
              <button
                onClick={refreshMonitors}
                className="mt-2 px-3 py-1.5 text-sm bg-[var(--bg-tertiary)] rounded hover:bg-[var(--accent)]"
              >
                Refresh
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {monitors.map((monitor, idx) => {
                const assignment = assignments.find((a) => a.monitorIndex === idx);
                const isActive = activeOutputs.has(idx);

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border ${
                      isActive
                        ? 'border-green-500/50 bg-green-950/20'
                        : 'border-[var(--border)] bg-[var(--bg-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-medium text-sm">
                          {monitor.name || `Display ${idx + 1}`}
                        </span>
                        {monitor.isPrimary && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-blue-600/30 text-blue-300">
                            Primary
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {monitor.width}×{monitor.height}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={assignment?.sceneId || ''}
                        onChange={(e) => handleSceneChange(idx, e.target.value)}
                        className="flex-1 px-2 py-1.5 text-sm bg-[var(--bg-secondary)] border border-[var(--border)] rounded text-[var(--text-primary)]"
                      >
                        <option value="">No output</option>
                        {scenes.map((scene) => (
                          <option key={scene.id} value={scene.id}>
                            {scene.name}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => handleToggleOutput(idx)}
                        className={`px-4 py-1.5 text-sm rounded font-medium transition-colors ${
                          isActive
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                      >
                        {isActive ? 'Close' : 'Open'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--border)] flex justify-between">
          <button
            onClick={refreshMonitors}
            className="px-3 py-1.5 text-sm bg-[var(--bg-primary)] border border-[var(--border)] rounded hover:bg-[var(--bg-tertiary)]"
          >
            Refresh Monitors
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm bg-[var(--accent)] text-white rounded hover:opacity-90"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
