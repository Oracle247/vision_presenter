import { Application } from 'pixi.js';
import { LayerManager } from './layers/LayerManager';
import type { ResolvedScene } from '../types';

/**
 * Scaled-down renderer for operator preview canvases.
 * Uses the same LayerManager but at a smaller resolution.
 */
export class PreviewRenderer {
  private app: Application | null = null;
  private layerManager: LayerManager | null = null;

  async init(canvas: HTMLCanvasElement, width: number, height: number): Promise<void> {
    this.app = new Application();
    await this.app.init({
      canvas,
      width,
      height,
      backgroundColor: 0x000000,
      antialias: true,
      resolution: 1,
      preference: 'webgl',
    });

    // Layers work in 1920x1080 coordinate space.
    // Scale the stage so it fits inside the small preview canvas.
    const scale = width / 1920;
    this.app.stage.scale.set(scale, scale);

    this.layerManager = new LayerManager(this.app.stage);
  }

  async applyScene(scene: ResolvedScene | null): Promise<void> {
    if (!this.layerManager || !this.app) return;

    if (!scene) {
      this.app.stage.visible = false;
      return;
    }

    this.app.stage.visible = true;
    await this.layerManager.applyScene(scene);
  }

  updateTimer(remainingMs: number, isRunning: boolean): void {
    this.layerManager?.updateTimer(remainingMs, isRunning);
  }

  destroy(): void {
    this.layerManager?.destroy();
    this.layerManager = null;
    if (this.app) {
      try {
        this.app.destroy(true, { children: true, texture: true });
      } catch {
        // PixiJS may throw if destroy is called before init completes
      }
      this.app = null;
    }
  }
}
