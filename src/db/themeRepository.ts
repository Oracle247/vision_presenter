import { v4 as uuid } from 'uuid';
import { getDatabase } from './database';
import type { Theme, ThemeCategory } from '../types';

interface ThemeRow {
  id: string;
  name: string;
  category: string;
  background_type: string;
  background_color: string | null;
  background_asset_id: string | null;
  font_family: string;
  font_size: number;
  font_color: string;
  text_align: string;
  line_height: number;
  vertical_align: string;
  padding: number;
  drop_shadow: number;
  shadow_color: string;
  shadow_blur: number;
  created_at: number;
  updated_at: number;
}

function rowToTheme(row: ThemeRow): Theme {
  return {
    id: row.id,
    name: row.name,
    category: row.category as ThemeCategory,
    backgroundType: row.background_type as Theme['backgroundType'],
    backgroundColor: row.background_color ?? '#000000',
    backgroundAssetId: row.background_asset_id,
    fontFamily: row.font_family,
    fontSize: row.font_size,
    fontColor: row.font_color,
    textAlign: row.text_align as Theme['textAlign'],
    lineHeight: row.line_height,
    verticalAlign: row.vertical_align as Theme['verticalAlign'],
    padding: row.padding,
    dropShadow: row.drop_shadow === 1,
    shadowColor: row.shadow_color,
    shadowBlur: row.shadow_blur,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllThemes(): Promise<Theme[]> {
  const db = await getDatabase();
  const rows = await db.select<ThemeRow[]>('SELECT * FROM themes ORDER BY category, name');
  return rows.map(rowToTheme);
}

export async function getThemesByCategory(category: ThemeCategory): Promise<Theme[]> {
  const db = await getDatabase();
  const rows = await db.select<ThemeRow[]>(
    'SELECT * FROM themes WHERE category = $1 ORDER BY name',
    [category]
  );
  return rows.map(rowToTheme);
}

export async function getThemeById(id: string): Promise<Theme | null> {
  const db = await getDatabase();
  const rows = await db.select<ThemeRow[]>('SELECT * FROM themes WHERE id = $1', [id]);
  return rows.length > 0 ? rowToTheme(rows[0]) : null;
}

export async function createTheme(theme: Omit<Theme, 'id' | 'createdAt' | 'updatedAt'>): Promise<Theme> {
  const db = await getDatabase();
  const id = uuid();
  const now = Date.now();

  await db.execute(
    `INSERT INTO themes (id, name, category, background_type, background_color, background_asset_id,
      font_family, font_size, font_color, text_align, line_height, vertical_align, padding,
      drop_shadow, shadow_color, shadow_blur, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
    [
      id, theme.name, theme.category, theme.backgroundType, theme.backgroundColor,
      theme.backgroundAssetId, theme.fontFamily, theme.fontSize, theme.fontColor,
      theme.textAlign, theme.lineHeight, theme.verticalAlign, theme.padding,
      theme.dropShadow ? 1 : 0, theme.shadowColor, theme.shadowBlur, now, now,
    ]
  );

  return { ...theme, id, createdAt: now, updatedAt: now };
}

export async function updateTheme(id: string, theme: Partial<Omit<Theme, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
  const db = await getDatabase();
  const now = Date.now();

  const existing = await getThemeById(id);
  if (!existing) return;

  const merged = { ...existing, ...theme };

  await db.execute(
    `UPDATE themes SET name = $1, category = $2, background_type = $3, background_color = $4,
      background_asset_id = $5, font_family = $6, font_size = $7, font_color = $8,
      text_align = $9, line_height = $10, vertical_align = $11, padding = $12,
      drop_shadow = $13, shadow_color = $14, shadow_blur = $15, updated_at = $16
     WHERE id = $17`,
    [
      merged.name, merged.category, merged.backgroundType, merged.backgroundColor,
      merged.backgroundAssetId, merged.fontFamily, merged.fontSize, merged.fontColor,
      merged.textAlign, merged.lineHeight, merged.verticalAlign, merged.padding,
      merged.dropShadow ? 1 : 0, merged.shadowColor, merged.shadowBlur, now, id,
    ]
  );
}

export async function deleteTheme(id: string): Promise<void> {
  const db = await getDatabase();
  await db.execute('DELETE FROM themes WHERE id = $1', [id]);
}

export async function createDefaultThemes(): Promise<void> {
  const db = await getDatabase();
  const existing = await db.select<{ id: string }[]>('SELECT id FROM themes LIMIT 1');
  if (existing.length > 0) return;

  await createTheme({
    name: 'Default Scripture',
    category: 'scripture',
    backgroundType: 'solid',
    backgroundColor: '#000000',
    backgroundAssetId: null,
    fontFamily: 'Arial',
    fontSize: 58,
    fontColor: '#ffffff',
    textAlign: 'center',
    lineHeight: 76,
    verticalAlign: 'center',
    padding: 60,
    dropShadow: true,
    shadowColor: '#000000',
    shadowBlur: 6,
  });

  await createTheme({
    name: 'Default Song',
    category: 'song',
    backgroundType: 'solid',
    backgroundColor: '#000000',
    backgroundAssetId: null,
    fontFamily: 'Arial',
    fontSize: 64,
    fontColor: '#ffffff',
    textAlign: 'center',
    lineHeight: 80,
    verticalAlign: 'center',
    padding: 60,
    dropShadow: true,
    shadowColor: '#000000',
    shadowBlur: 6,
  });
}
