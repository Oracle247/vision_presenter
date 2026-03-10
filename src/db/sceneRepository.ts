import { v4 as uuid } from 'uuid';
import { getDatabase } from './database';
import type { SceneTemplate, SceneLayerConfig } from '../types';

interface SceneRow {
  id: string;
  name: string;
  layers_json: string;
  created_at: number;
  updated_at: number;
}

function rowToScene(row: SceneRow): SceneTemplate {
  return {
    id: row.id,
    name: row.name,
    layers: JSON.parse(row.layers_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllScenes(): Promise<SceneTemplate[]> {
  const db = await getDatabase();
  const rows = await db.select<SceneRow[]>('SELECT * FROM scene_templates ORDER BY name');
  return rows.map(rowToScene);
}

export async function getSceneById(id: string): Promise<SceneTemplate | null> {
  const db = await getDatabase();
  const rows = await db.select<SceneRow[]>('SELECT * FROM scene_templates WHERE id = $1', [id]);
  return rows.length > 0 ? rowToScene(rows[0]) : null;
}

export async function createScene(
  name: string,
  layers: SceneLayerConfig[]
): Promise<SceneTemplate> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    'INSERT INTO scene_templates (id, name, layers_json, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)',
    [id, name, JSON.stringify(layers), now, now]
  );

  return { id, name, layers, createdAt: now, updatedAt: now };
}

export async function updateScene(
  id: string,
  name: string,
  layers: SceneLayerConfig[]
): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();

  await db.execute(
    'UPDATE scene_templates SET name = $1, layers_json = $2, updated_at = $3 WHERE id = $4',
    [name, JSON.stringify(layers), now, id]
  );
}

export async function deleteScene(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM scene_templates WHERE id = $1', [id]);
}

/** Creates default scenes for a fresh install */
export async function createDefaultScenes(): Promise<void> {
  const db = await getDatabase();
  const existing = await db.select<{ id: string }[]>('SELECT id FROM scene_templates LIMIT 1');
  if (existing.length > 0) return;

  await createScene('Projector', [
    { type: 'background', enabled: true, config: { type: 'solid', color: '#000000' } },
    { type: 'lyrics', enabled: true, config: {
      text: '', fontFamily: 'Arial', fontSize: 64, color: '#ffffff',
      align: 'center', lineHeight: 80, dropShadow: true,
      shadowColor: '#000000', shadowBlur: 6, verticalAlign: 'center', padding: 60,
    }},
    { type: 'overlay', enabled: false, config: {
      showTimer: false, showLogo: false, logoPosition: 'bottom-right',
      logoScale: 0.15, timerFontSize: 48, timerColor: '#ffffff', timerPosition: 'bottom-center',
    }},
  ]);

  await createScene('Stage Monitor', [
    { type: 'background', enabled: true, config: { type: 'solid', color: '#000000' } },
    { type: 'lyrics', enabled: true, config: {
      text: '', fontFamily: 'Arial', fontSize: 56, color: '#ffffff',
      align: 'center', lineHeight: 72, dropShadow: true,
      shadowColor: '#000000', shadowBlur: 4, verticalAlign: 'center', padding: 40,
    }},
    { type: 'overlay', enabled: true, config: {
      showTimer: true, showLogo: false, logoPosition: 'bottom-right',
      logoScale: 0.15, timerFontSize: 40, timerColor: '#ffcc00', timerPosition: 'bottom-center',
    }},
  ]);

  await createScene('Timer Only', [
    { type: 'background', enabled: true, config: { type: 'solid', color: '#000000' } },
    { type: 'overlay', enabled: true, config: {
      showTimer: true, showLogo: false, logoPosition: 'bottom-right',
      logoScale: 0.15, timerFontSize: 120, timerColor: '#ffffff', timerPosition: 'center',
    }},
  ]);
}
