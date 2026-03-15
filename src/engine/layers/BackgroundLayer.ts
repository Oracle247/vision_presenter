import { Container, Sprite, Texture, VideoSource } from 'pixi.js';
import type { BackgroundConfig } from '../../types';
import { textureCache } from '../pool/TextureCache';

export class BackgroundLayer {
  readonly container = new Container();
  private sprite: Sprite | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private width = 1920;
  private height = 1080;

  async apply(config: BackgroundConfig | null): Promise<void> {
    this.cleanup();

    if (!config) {
      this.container.visible = false;
      return;
    }
    this.container.visible = true;

    if (config.type === 'video' && config.src) {
      this.videoElement = document.createElement('video');
      this.videoElement.src = config.src;
      this.videoElement.loop = true;
      this.videoElement.muted = true;
      this.videoElement.playsInline = true;
      this.videoElement.autoplay = true;

      // Wait until video has enough data to display a frame
      await new Promise<void>((resolve) => {
        const vid = this.videoElement!;
        if (vid.readyState >= 3) {
          resolve();
        } else {
          vid.addEventListener('canplay', () => resolve(), { once: true });
          vid.addEventListener('error', () => resolve(), { once: true });
          setTimeout(resolve, 5000);
        }
        vid.load();
      });

      await this.videoElement.play().catch((err) => {
        console.warn('[BackgroundLayer] Video autoplay failed:', err);
      });

      const videoSource = new VideoSource({
        resource: this.videoElement,
        autoPlay: true,
        autoGarbageCollect: false,
      });
      const texture = new Texture({ source: videoSource });
      this.sprite = new Sprite(texture);

      // Re-fit once video dimensions are known
      const vid = this.videoElement;
      const refit = () => { if (this.sprite) this.coverFit(this.sprite); };
      vid.addEventListener('playing', refit, { once: true });
    } else if (config.type === 'image' && config.src) {
      const key = config.assetId || config.src;
      const texture = await textureCache.get(key, config.src);
      this.sprite = new Sprite(texture);
    } else {
      // Solid color
      this.sprite = new Sprite(Texture.WHITE);
      this.sprite.tint = parseInt((config.color || '#000000').replace('#', ''), 16);
    }

    if (config.opacity !== undefined) {
      this.sprite.alpha = config.opacity;
    }

    this.coverFit(this.sprite);
    this.container.addChild(this.sprite);
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
    if (this.sprite) {
      this.coverFit(this.sprite);
    }
  }

  private coverFit(sprite: Sprite): void {
    const tw = sprite.texture.width || 1;
    const th = sprite.texture.height || 1;
    const scale = Math.max(this.width / tw, this.height / th);
    sprite.width = tw * scale;
    sprite.height = th * scale;
    sprite.anchor.set(0.5);
    sprite.position.set(this.width / 2, this.height / 2);
  }

  private cleanup(): void {
    if (this.videoElement) {
      this.videoElement.pause();
      this.videoElement.removeAttribute('src');
      this.videoElement.load();
      this.videoElement = null;
    }
    if (this.sprite) {
      this.container.removeChild(this.sprite);
      this.sprite = null;
    }
  }

  destroy(): void {
    this.cleanup();
    this.container.destroy({ children: true });
  }
}
