import type { BibleVerse } from '../../types/bible';

const MAX_CACHED_CHAPTERS = 50;

interface CacheEntry {
  verses: BibleVerse[];
  lastUsed: number;
}

const cache = new Map<string, CacheEntry>();

function makeKey(versionId: string, book: number, chapter: number): string {
  return `${versionId}-${book}-${chapter}`;
}

export function getCachedChapter(
  versionId: string,
  book: number,
  chapter: number
): BibleVerse[] | null {
  const key = makeKey(versionId, book, chapter);
  const entry = cache.get(key);
  if (!entry) return null;
  entry.lastUsed = Date.now();
  return entry.verses;
}

export function setCachedChapter(
  versionId: string,
  book: number,
  chapter: number,
  verses: BibleVerse[]
): void {
  const key = makeKey(versionId, book, chapter);
  cache.set(key, { verses, lastUsed: Date.now() });
  evictIfNeeded();
}

export function invalidateVersion(versionId: string): void {
  for (const key of cache.keys()) {
    if (key.startsWith(`${versionId}-`)) {
      cache.delete(key);
    }
  }
}

export function clearCache(): void {
  cache.clear();
}

function evictIfNeeded(): void {
  if (cache.size <= MAX_CACHED_CHAPTERS) return;

  const entries = Array.from(cache.entries()).sort(
    (a, b) => a[1].lastUsed - b[1].lastUsed
  );

  const toRemove = cache.size - MAX_CACHED_CHAPTERS;
  for (let i = 0; i < toRemove; i++) {
    cache.delete(entries[i][0]);
  }
}
