import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { invoke } from '@tauri-apps/api/core';
import type { MonitorInfo } from '../types';

const projectionWindows = new Map<number, WebviewWindow>();

export async function listMonitors(): Promise<MonitorInfo[]> {
  return invoke<MonitorInfo[]>('list_monitors');
}

export async function openProjectionWindow(monitorIndex: number): Promise<WebviewWindow> {
  // Close existing window on this monitor if any
  await closeProjectionWindow(monitorIndex);

  const monitors = await listMonitors();
  const monitor = monitors[monitorIndex];
  if (!monitor) throw new Error(`Monitor ${monitorIndex} not found`);

  const label = `projection-${monitorIndex}`;

  const win = new WebviewWindow(label, {
    url: '/projection.html',
    title: `Projection Output ${monitorIndex + 1}`,
    x: monitor.x,
    y: monitor.y,
    width: monitor.width,
    height: monitor.height,
    fullscreen: true,
    decorations: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    focus: false,
  });

  return new Promise<WebviewWindow>((resolve, reject) => {
    win.once('tauri://created', () => {
      projectionWindows.set(monitorIndex, win);
      resolve(win);
    });
    win.once('tauri://error', (e) => {
      reject(new Error(`Failed to create projection window: ${e}`));
    });
  });
}

export async function closeProjectionWindow(monitorIndex: number): Promise<void> {
  const win = projectionWindows.get(monitorIndex);
  if (win) {
    try {
      await win.close();
    } catch {
      // Window may already be closed
    }
    projectionWindows.delete(monitorIndex);
  }
}

export async function closeAllProjectionWindows(): Promise<void> {
  const indices = Array.from(projectionWindows.keys());
  for (const idx of indices) {
    await closeProjectionWindow(idx);
  }
}

export function getProjectionWindow(monitorIndex: number): WebviewWindow | undefined {
  return projectionWindows.get(monitorIndex);
}

export function getActiveProjectionWindows(): Map<number, WebviewWindow> {
  return new Map(projectionWindows);
}

let floatingPreviewWindow: WebviewWindow | null = null;

/**
 * Opens a floating projection window on the primary monitor.
 * Used when no external display is connected (like EasyWorship's preview).
 */
export async function openFloatingPreview(): Promise<WebviewWindow> {
  if (floatingPreviewWindow) {
    try {
      await floatingPreviewWindow.setFocus();
      return floatingPreviewWindow;
    } catch {
      floatingPreviewWindow = null;
    }
  }

  const win = new WebviewWindow('floating-preview', {
    url: '/projection.html',
    title: 'Live Output Preview',
    width: 960,
    height: 540,
    center: true,
    decorations: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    focus: true,
    resizable: true,
  });

  return new Promise<WebviewWindow>((resolve, reject) => {
    win.once('tauri://created', () => {
      floatingPreviewWindow = win;
      resolve(win);
    });
    win.once('tauri://error', (e) => {
      reject(new Error(`Failed to create floating preview: ${e}`));
    });
  });
}

export async function closeFloatingPreview(): Promise<void> {
  if (floatingPreviewWindow) {
    try {
      await floatingPreviewWindow.close();
    } catch {
      // Window may already be closed
    }
    floatingPreviewWindow = null;
  }
}

export function isFloatingPreviewOpen(): boolean {
  return floatingPreviewWindow !== null;
}
