import { Container } from 'pixi.js';
import { BackgroundLayer } from './BackgroundLayer';
import { MediaLayer } from './MediaLayer';
import { LyricsLayer } from './LyricsLayer';
import { OverlayLayer } from './OverlayLayer';
import type { ResolvedScene } from '../../types';

export class LayerManager {
  private backgroundLayer: BackgroundLayer;
  private mediaLayer: MediaLayer;
  private lyricsLayer: LyricsLayer;
  private overlayLayer: OverlayLayer;

  constructor(stage: Container) {
    this.backgroundLayer = new BackgroundLayer();
    this.mediaLayer = new MediaLayer();
    this.lyricsLayer = new LyricsLayer();
    this.overlayLayer = new OverlayLayer();

    // Add in z-order: background → media → lyrics → overlay
    stage.addChild(
      this.backgroundLayer.container,
      this.mediaLayer.container,
      this.lyricsLayer.container,
      this.overlayLayer.container
    );
  }

  async applyScene(scene: ResolvedScene): Promise<void> {
    await this.backgroundLayer.apply(scene.background);
    await this.mediaLayer.apply(scene.media);
    this.lyricsLayer.apply(scene.lyrics);
    this.overlayLayer.apply(scene.overlay);
  }

  updateTimer(remainingMs: number, isRunning: boolean): void {
    this.overlayLayer.updateTimer(remainingMs, isRunning);
  }

  resize(w: number, h: number): void {
    this.backgroundLayer.resize(w, h);
    this.mediaLayer.resize(w, h);
    this.lyricsLayer.resize(w, h);
    this.overlayLayer.resize(w, h);
  }

  destroy(): void {
    this.backgroundLayer.destroy();
    this.mediaLayer.destroy();
    this.lyricsLayer.destroy();
    this.overlayLayer.destroy();
  }
}
