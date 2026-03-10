import { Assets, Texture } from 'pixi.js';

interface CacheEntry {
  texture: Texture;
  refCount: number;
  lastUsed: number;
}

/**
 * Reference-counted LRU texture cache.
 * Prevents unbounded GPU memory growth during long services.
 */
export class TextureCache {
  private cache = new Map<string, CacheEntry>();
  private maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  async get(key: string, src?: string): Promise<Texture> {
    const entry = this.cache.get(key);
    if (entry) {
      entry.refCount++;
      entry.lastUsed = Date.now();
      return entry.texture;
    }

    // Load texture
    const texture = src ? await Assets.load<Texture>(src) : Texture.WHITE;
    this.cache.set(key, { texture, refCount: 1, lastUsed: Date.now() });
    this.evictIfNeeded();
    return texture;
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  release(key: string): void {
    const entry = this.cache.get(key);
    if (entry) {
      entry.refCount = Math.max(0, entry.refCount - 1);
    }
  }

  /** Force eviction of unreferenced textures */
  evictIfNeeded(): void {
    if (this.cache.size <= this.maxSize) return;

    const evictable = [...this.cache.entries()]
      .filter(([, v]) => v.refCount === 0)
      .sort((a, b) => a[1].lastUsed - b[1].lastUsed);

    for (const [key, entry] of evictable) {
      entry.texture.destroy(true);
      this.cache.delete(key);
      if (this.cache.size <= this.maxSize) break;
    }
  }

  /** Periodic cleanup — call every ~30 minutes */
  periodicCleanup(): void {
    const cutoff = Date.now() - 30 * 60 * 1000; // 30 min age
    for (const [key, entry] of this.cache.entries()) {
      if (entry.refCount === 0 && entry.lastUsed < cutoff) {
        entry.texture.destroy(true);
        this.cache.delete(key);
      }
    }
  }

  destroy(): void {
    for (const [, entry] of this.cache.entries()) {
      entry.texture.destroy(true);
    }
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

// Singleton for use across the app
export const textureCache = new TextureCache();
