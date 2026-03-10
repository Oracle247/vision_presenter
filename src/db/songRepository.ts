import { v4 as uuid } from 'uuid';
import { getDatabase } from './database';
import type { Song, SongArrangement } from '../types';

interface SongRow {
  id: string;
  title: string;
  author: string;
  copyright: string;
  ccli_number: string;
  raw_lyrics: string;
  created_at: number;
  updated_at: number;
}

function rowToSong(row: SongRow): Song {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    copyright: row.copyright,
    ccliNumber: row.ccli_number,
    rawLyrics: row.raw_lyrics,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllSongs(): Promise<Song[]> {
  const db = await getDatabase();
  const rows = await db.select<SongRow[]>('SELECT * FROM songs ORDER BY title');
  return rows.map(rowToSong);
}

export async function getSongById(id: string): Promise<Song | null> {
  const db = await getDatabase();
  const rows = await db.select<SongRow[]>('SELECT * FROM songs WHERE id = $1', [id]);
  return rows.length > 0 ? rowToSong(rows[0]) : null;
}

export async function createSong(
  title: string,
  rawLyrics: string,
  author = '',
  copyright = '',
  ccliNumber = ''
): Promise<Song> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    `INSERT INTO songs (id, title, author, copyright, ccli_number, raw_lyrics, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, title, author, copyright, ccliNumber, rawLyrics, now, now]
  );

  return { id, title, author, copyright, ccliNumber, rawLyrics, createdAt: now, updatedAt: now };
}

export async function updateSong(
  id: string,
  updates: Partial<Pick<Song, 'title' | 'author' | 'copyright' | 'ccliNumber' | 'rawLyrics'>>
): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();

  const fields: string[] = ['updated_at = $1'];
  const values: unknown[] = [now];
  let paramIndex = 2;

  if (updates.title !== undefined) {
    fields.push(`title = $${paramIndex++}`);
    values.push(updates.title);
  }
  if (updates.author !== undefined) {
    fields.push(`author = $${paramIndex++}`);
    values.push(updates.author);
  }
  if (updates.copyright !== undefined) {
    fields.push(`copyright = $${paramIndex++}`);
    values.push(updates.copyright);
  }
  if (updates.ccliNumber !== undefined) {
    fields.push(`ccli_number = $${paramIndex++}`);
    values.push(updates.ccliNumber);
  }
  if (updates.rawLyrics !== undefined) {
    fields.push(`raw_lyrics = $${paramIndex++}`);
    values.push(updates.rawLyrics);
  }

  values.push(id);
  await db.execute(
    `UPDATE songs SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    values
  );
}

export async function deleteSong(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM songs WHERE id = $1', [id]);
}

export async function searchSongs(query: string): Promise<Song[]> {
  const db = await getDatabase();
  const rows = await db.select<SongRow[]>(
    'SELECT * FROM songs WHERE title LIKE $1 OR raw_lyrics LIKE $1 ORDER BY title',
    [`%${query}%`]
  );
  return rows.map(rowToSong);
}

// Arrangements

interface ArrangementRow {
  id: string;
  song_id: string;
  name: string;
  section_order: string;
  created_at: number;
}

export async function getArrangements(songId: string): Promise<SongArrangement[]> {
  const db = await getDatabase();
  const rows = await db.select<ArrangementRow[]>(
    'SELECT * FROM song_arrangements WHERE song_id = $1',
    [songId]
  );
  return rows.map((r) => ({
    id: r.id,
    songId: r.song_id,
    name: r.name,
    sectionOrder: JSON.parse(r.section_order),
    createdAt: r.created_at,
  }));
}

export async function createArrangement(
  songId: string,
  name: string,
  sectionOrder: string[]
): Promise<SongArrangement> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    `INSERT INTO song_arrangements (id, song_id, name, section_order, created_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, songId, name, JSON.stringify(sectionOrder), now]
  );

  return { id, songId, name, sectionOrder, createdAt: now };
}
