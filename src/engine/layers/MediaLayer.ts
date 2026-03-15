import { Container, Sprite } from 'pixi.js';
import type { MediaConfig } from '../../types';
import { textureCache } from '../pool/TextureCache';

export class MediaLayer {
  readonly container = new Container();
  private sprite: Sprite | null = null;
  private width = 1920;
  private height = 1080;

  async apply(config: MediaConfig | null): Promise<void> {
    this.cleanup();

    if (!config || !config.src) {
      this.container.visible = false;
      return;
    }
    this.container.visible = true;

    const key = config.assetId || config.src;
    const texture = await textureCache.get(key, config.src);
    this.sprite = new Sprite(texture);

    if (config.opacity !== undefined) {
      this.sprite.alpha = config.opacity;
    }

    this.fitSprite(this.sprite, config.fit);
    this.container.addChild(this.sprite);
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
  }

  private fitSprite(sprite: Sprite, fit: 'cover' | 'contain' | 'fill'): void {
    const tw = sprite.texture.width || 1;
    const th = sprite.texture.height || 1;

    switch (fit) {
      case 'cover': {
        const scale = Math.max(this.width / tw, this.height / th);
        sprite.width = tw * scale;
        sprite.height = th * scale;
        break;
      }
      case 'contain': {
        const scale = Math.min(this.width / tw, this.height / th);
        sprite.width = tw * scale;
        sprite.height = th * scale;
        break;
      }
      case 'fill':
        sprite.width = this.width;
        sprite.height = this.height;
        break;
    }

    sprite.anchor.set(0.5);
    sprite.position.set(this.width / 2, this.height / 2);
  }

  private cleanup(): void {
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
