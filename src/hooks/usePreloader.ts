import { useEffect, useRef } from 'react';
import { usePlaylistStore } from '../stores/playlistStore';
import { usePresentationStore } from '../stores/presentationStore';
import { textureCache } from '../engine/pool/TextureCache';
import { convertFileSrc } from '@tauri-apps/api/core';
import { getMediaById } from '../db/mediaRepository';

/**
 * Preloads textures for upcoming playlist items.
 * Releases textures that are far behind the current position.
 */
export function usePreloader(): void {
  const items = usePlaylistStore((s) => s.items);
  const activeItemId = usePresentationStore((s) => s.activePlaylistItemId);
  const preloadedIds = useRef(new Set<string>());

  useEffect(() => {
    if (items.length === 0) return;

    const activeIndex = items.findIndex((i) => i.id === activeItemId);
    if (activeIndex < 0) return;

    // Preload current + next 2
    const toPreload = items.slice(activeIndex, activeIndex + 3);
    for (const item of toPreload) {
      const bgId = item.backgroundId;
      if (bgId && !preloadedIds.current.has(bgId)) {
        preloadedIds.current.add(bgId);
        getMediaById(bgId).then((asset) => {
          if (asset) {
            const src = convertFileSrc(asset.filePath);
            textureCache.get(asset.id, src).catch(() => {});
          }
        });
      }
    }

    // Release textures > 5 positions behind
    if (activeIndex > 5) {
      const toRelease = items.slice(0, activeIndex - 5);
      for (const item of toRelease) {
        if (item.backgroundId && preloadedIds.current.has(item.backgroundId)) {
          textureCache.release(item.backgroundId);
          preloadedIds.current.delete(item.backgroundId);
        }
      }
    }
  }, [activeItemId, items]);

  // Periodic cleanup every 30 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      textureCache.periodicCleanup();
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);
}
