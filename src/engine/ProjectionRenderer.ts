import { Application } from 'pixi.js';
import { LayerManager } from './layers/LayerManager';
import type { ResolvedScene } from '../types';

/**
 * Main renderer for projection windows.
 * Each projection window creates its own instance (WebGL contexts can't be shared).
 */
export class ProjectionRenderer {
  private app: Application | null = null;
  private layerManager: LayerManager | null = null;
  private currentScene: ResolvedScene | null = null;
  private isBlackout = false;

  async init(canvas: HTMLCanvasElement): Promise<void> {
    this.app = new Application();
    await this.app.init({
      canvas,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: 0x000000,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      preference: 'webgl',
    });

    this.layerManager = new LayerManager(this.app.stage);
    // Sync layer coordinate space with actual window size
    this.layerManager.resize(window.innerWidth, window.innerHeight);

    const handleResize = () => {
      if (!this.app) return;
      this.app.renderer.resize(window.innerWidth, window.innerHeight);
      this.layerManager?.resize(window.innerWidth, window.innerHeight);
      // Re-apply scene to reposition content for new dimensions
      if (this.currentScene && !this.isBlackout) {
        this.layerManager?.applyScene(this.currentScene);
      }
    };

    window.addEventListener('resize', handleResize);
  }

  async applyScene(scene: ResolvedScene | null): Promise<void> {
    if (!this.layerManager) return;

    this.currentScene = scene;

    if (!scene || this.isBlackout) {
      this.app!.stage.visible = false;
      return;
    }

    this.app!.stage.visible = true;
    await this.layerManager.applyScene(scene);
  }

  setBlackout(on: boolean): void {
    this.isBlackout = on;
    if (this.app) {
      this.app.stage.visible = !on;
    }
  }

  updateTimer(remainingMs: number, isRunning: boolean): void {
    this.layerManager?.updateTimer(remainingMs, isRunning);
  }

  getScene(): ResolvedScene | null {
    return this.currentScene;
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
