import { getDatabase } from './database';
import { v4 as uuidv4 } from 'uuid';
import type { BibleVersion, BibleVerse } from '../types/bible';

export async function getAllVersions(): Promise<BibleVersion[]> {
  const db = await getDatabase();
  const rows = await db.select<
    { id: string; name: string; abbreviation: string; language: string; created_at: number }[]
  >('SELECT * FROM bible_versions ORDER BY abbreviation');
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    abbreviation: r.abbreviation,
    language: r.language,
    createdAt: r.created_at,
  }));
}

export async function createVersion(
  name: string,
  abbreviation: string,
  language = 'en'
): Promise<BibleVersion> {
  const db = await getDatabase();
  const id = uuidv4();
  const now = Date.now();
  await db.execute(
    'INSERT INTO bible_versions (id, name, abbreviation, language, created_at) VALUES ($1, $2, $3, $4, $5)',
    [id, name, abbreviation, language, now]
  );
  return { id, name, abbreviation, language, createdAt: now };
}

export async function deleteVersion(id: string): Promise<void> {
  const db = await getDatabase();
  try {
    await db.execute('DELETE FROM bible_search WHERE version_id = $1', [id]);
  } catch {
    // FTS table may not exist
  }
  await db.execute('DELETE FROM bible_versions WHERE id = $1', [id]);
}

export async function getVerses(
  versionId: string,
  book: number,
  chapter: number
): Promise<BibleVerse[]> {
  const db = await getDatabase();
  const rows = await db.select<
    { id: string; version_id: string; book: number; chapter: number; verse: number; text: string }[]
  >(
    'SELECT * FROM bible_verses WHERE version_id = $1 AND book = $2 AND chapter = $3 ORDER BY verse',
    [versionId, book, chapter]
  );
  return rows.map((r) => ({
    id: r.id,
    versionId: r.version_id,
    book: r.book,
    chapter: r.chapter,
    verse: r.verse,
    text: r.text,
  }));
}

export async function searchVersesFts(
  versionId: string,
  query: string,
  limit = 50
): Promise<BibleVerse[]> {
  const db = await getDatabase();
  try {
    const rows = await db.select<
      { version_id: string; book_id: number; chapter: number; verse: number; text: string }[]
    >(
      'SELECT version_id, book_id, chapter, verse, text FROM bible_search WHERE bible_search MATCH $1 AND version_id = $2 LIMIT $3',
      [query, versionId, limit]
    );
    return rows.map((r) => ({
      id: `${r.version_id}-${r.book_id}-${r.chapter}-${r.verse}`,
      versionId: r.version_id,
      book: r.book_id,
      chapter: r.chapter,
      verse: r.verse,
      text: r.text,
    }));
  } catch {
    return searchVersesLike(versionId, query, limit);
  }
}

async function searchVersesLike(
  versionId: string,
  query: string,
  limit: number
): Promise<BibleVerse[]> {
  const db = await getDatabase();
  const rows = await db.select<
    { id: string; version_id: string; book: number; chapter: number; verse: number; text: string }[]
  >(
    'SELECT * FROM bible_verses WHERE version_id = $1 AND text LIKE $2 ORDER BY book, chapter, verse LIMIT $3',
    [versionId, `%${query}%`, limit]
  );
  return rows.map((r) => ({
    id: r.id,
    versionId: r.version_id,
    book: r.book,
    chapter: r.chapter,
    verse: r.verse,
    text: r.text,
  }));
}

const BATCH_SIZE = 200;

export async function insertVersesBatch(
  versionId: string,
  verses: { book: number; chapter: number; verse: number; text: string }[],
  onProgress?: (imported: number, total: number) => void
): Promise<void> {
  const db = await getDatabase();
  const total = verses.length;

  for (let i = 0; i < total; i += BATCH_SIZE) {
    const batch = verses.slice(i, i + BATCH_SIZE);
    for (const v of batch) {
      const id = uuidv4();
      await db.execute(
        'INSERT OR REPLACE INTO bible_verses (id, version_id, book, chapter, verse, text) VALUES ($1, $2, $3, $4, $5, $6)',
        [id, versionId, v.book, v.chapter, v.verse, v.text]
      );
    }
    onProgress?.(Math.min(i + BATCH_SIZE, total), total);
    // Yield to event loop to avoid blocking UI
    await new Promise((r) => setTimeout(r, 0));
  }
}

export async function buildSearchIndex(versionId: string): Promise<void> {
  const db = await getDatabase();
  try {
    await db.execute('DELETE FROM bible_search WHERE version_id = $1', [versionId]);

    const allVerses = await db.select<
      { text: string; book: number; chapter: number; verse: number }[]
    >(
      'SELECT text, book, chapter, verse FROM bible_verses WHERE version_id = $1 ORDER BY book, chapter, verse',
      [versionId]
    );

    for (let i = 0; i < allVerses.length; i += BATCH_SIZE) {
      const batch = allVerses.slice(i, i + BATCH_SIZE);
      for (const v of batch) {
        await db.execute(
          'INSERT INTO bible_search (text, version_id, book_id, chapter, verse) VALUES ($1, $2, $3, $4, $5)',
          [v.text, versionId, v.book, v.chapter, v.verse]
        );
      }
      await new Promise((r) => setTimeout(r, 0));
    }
  } catch (e) {
    console.warn('[Bible] FTS index build failed, LIKE search will be used:', e);
  }
}

export async function getVerseCount(versionId: string): Promise<number> {
  const db = await getDatabase();
  const rows = await db.select<{ count: number }[]>(
    'SELECT COUNT(*) as count FROM bible_verses WHERE version_id = $1',
    [versionId]
  );
  return rows[0]?.count ?? 0;
}
