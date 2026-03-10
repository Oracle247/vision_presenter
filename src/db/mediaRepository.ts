import { v4 as uuid } from 'uuid';
import { getDatabase } from './database';
import type { MediaAsset, MediaType } from '../types';

interface MediaRow {
  id: string;
  name: string;
  file_path: string;
  media_type: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  duration_ms: number | null;
  thumbnail: string | null;
  created_at: number;
}

function rowToAsset(row: MediaRow): MediaAsset {
  return {
    id: row.id,
    name: row.name,
    filePath: row.file_path,
    mediaType: row.media_type as MediaType,
    mimeType: row.mime_type,
    width: row.width,
    height: row.height,
    durationMs: row.duration_ms,
    thumbnail: row.thumbnail,
    createdAt: row.created_at,
  };
}

export async function getAllMedia(): Promise<MediaAsset[]> {
  const db = await getDatabase();
  const rows = await db.select<MediaRow[]>('SELECT * FROM media_assets ORDER BY created_at DESC');
  return rows.map(rowToAsset);
}

export async function getMediaByType(mediaType: MediaType): Promise<MediaAsset[]> {
  const db = await getDatabase();
  const rows = await db.select<MediaRow[]>(
    'SELECT * FROM media_assets WHERE media_type = $1 ORDER BY name',
    [mediaType]
  );
  return rows.map(rowToAsset);
}

export async function getMediaById(id: string): Promise<MediaAsset | null> {
  const db = await getDatabase();
  const rows = await db.select<MediaRow[]>('SELECT * FROM media_assets WHERE id = $1', [id]);
  return rows.length > 0 ? rowToAsset(rows[0]) : null;
}

export async function createMediaAsset(
  name: string,
  filePath: string,
  mediaType: MediaType,
  mimeType: string,
  width?: number,
  height?: number,
  durationMs?: number,
  thumbnail?: string
): Promise<MediaAsset> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    `INSERT INTO media_assets (id, name, file_path, media_type, mime_type, width, height, duration_ms, thumbnail, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [id, name, filePath, mediaType, mimeType, width ?? null, height ?? null, durationMs ?? null, thumbnail ?? null, now]
  );

  return {
    id,
    name,
    filePath,
    mediaType,
    mimeType,
    width: width ?? null,
    height: height ?? null,
    durationMs: durationMs ?? null,
    thumbnail: thumbnail ?? null,
    createdAt: now,
  };
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM media_assets WHERE id = $1', [id]);
}
