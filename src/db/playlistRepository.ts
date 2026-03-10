import { v4 as uuid } from 'uuid';
import { getDatabase } from './database';
import type { Playlist, PlaylistItem, PlaylistItemType } from '../types';

interface PlaylistRow {
  id: string;
  name: string;
  service_date: string | null;
  created_at: number;
  updated_at: number;
}

interface PlaylistItemRow {
  id: string;
  playlist_id: string;
  sort_order: number;
  item_type: string;
  title: string;
  song_id: string | null;
  arrangement_id: string | null;
  media_id: string | null;
  content_json: string | null;
  scene_id: string | null;
  background_id: string | null;
}

function rowToPlaylist(row: PlaylistRow): Playlist {
  return {
    id: row.id,
    name: row.name,
    serviceDate: row.service_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToItem(row: PlaylistItemRow): PlaylistItem {
  return {
    id: row.id,
    playlistId: row.playlist_id,
    sortOrder: row.sort_order,
    itemType: row.item_type as PlaylistItemType,
    title: row.title,
    songId: row.song_id,
    arrangementId: row.arrangement_id,
    mediaId: row.media_id,
    contentJson: row.content_json,
    sceneId: row.scene_id,
    backgroundId: row.background_id,
  };
}

// Playlist CRUD

export async function getAllPlaylists(): Promise<Playlist[]> {
  const db = await getDatabase();
  const rows = await db.select<PlaylistRow[]>('SELECT * FROM playlists ORDER BY created_at DESC');
  return rows.map(rowToPlaylist);
}

export async function createPlaylist(name: string, serviceDate?: string): Promise<Playlist> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    'INSERT INTO playlists (id, name, service_date, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)',
    [id, name, serviceDate ?? null, now, now]
  );

  return { id, name, serviceDate: serviceDate ?? null, createdAt: now, updatedAt: now };
}

export async function deletePlaylist(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM playlists WHERE id = $1', [id]);
}

// Playlist Items

export async function getPlaylistItems(playlistId: string): Promise<PlaylistItem[]> {
  const db = await getDatabase();
  const rows = await db.select<PlaylistItemRow[]>(
    'SELECT * FROM playlist_items WHERE playlist_id = $1 ORDER BY sort_order',
    [playlistId]
  );
  return rows.map(rowToItem);
}

export async function addPlaylistItem(
  playlistId: string,
  sortOrder: number,
  itemType: PlaylistItemType,
  title: string,
  options: {
    songId?: string;
    arrangementId?: string;
    mediaId?: string;
    contentJson?: string;
    sceneId?: string;
    backgroundId?: string;
  } = {}
): Promise<PlaylistItem> {
  const db = await getDatabase();
  const id = uuid();

  await db.execute(
    `INSERT INTO playlist_items (id, playlist_id, sort_order, item_type, title, song_id, arrangement_id, media_id, content_json, scene_id, background_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      id, playlistId, sortOrder, itemType, title,
      options.songId ?? null, options.arrangementId ?? null,
      options.mediaId ?? null, options.contentJson ?? null,
      options.sceneId ?? null, options.backgroundId ?? null,
    ]
  );

  return {
    id,
    playlistId,
    sortOrder,
    itemType,
    title,
    songId: options.songId ?? null,
    arrangementId: options.arrangementId ?? null,
    mediaId: options.mediaId ?? null,
    contentJson: options.contentJson ?? null,
    sceneId: options.sceneId ?? null,
    backgroundId: options.backgroundId ?? null,
  };
}

export async function removePlaylistItem(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM playlist_items WHERE id = $1', [id]);
}

export async function reorderPlaylistItems(
  playlistId: string,
  orderedIds: string[]
): Promise<void> {
  const db = await getDatabase();
  for (let i = 0; i < orderedIds.length; i++) {
    await db.execute(
      'UPDATE playlist_items SET sort_order = $1 WHERE id = $2 AND playlist_id = $3',
      [i, orderedIds[i], playlistId]
    );
  }
}
