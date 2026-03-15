import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (db) return db;
  db = await Database.load('sqlite:vision_presenter.db');
  await runMigrations(db);
  return db;
}

async function runMigrations(database: Database): Promise<void> {
  // Create migrations tracking table
  await database.execute(
    `CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at INTEGER NOT NULL
    )`
  );

  for (const migration of migrations) {
    const applied = await database.select<{ name: string }[]>(
      'SELECT name FROM _migrations WHERE name = $1',
      [migration.name]
    );

    if (applied.length === 0) {
      // Execute each statement individually (Tauri SQL plugin only supports one at a time)
      for (const stmt of migration.statements) {
        const trimmed = stmt.trim();
        if (trimmed.length > 0) {
          await database.execute(trimmed);
        }
      }
      await database.execute(
        'INSERT INTO _migrations (name, applied_at) VALUES ($1, $2)',
        [migration.name, Date.now()]
      );
      console.log(`[DB] Applied migration: ${migration.name}`);
    }
  }
}

const migrations = [
  {
    name: '001_core_tables',
    statements: [
      `CREATE TABLE songs (
        id            TEXT PRIMARY KEY,
        title         TEXT NOT NULL,
        author        TEXT DEFAULT '',
        copyright     TEXT DEFAULT '',
        ccli_number   TEXT DEFAULT '',
        raw_lyrics    TEXT NOT NULL,
        created_at    INTEGER NOT NULL,
        updated_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE song_arrangements (
        id            TEXT PRIMARY KEY,
        song_id       TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
        name          TEXT NOT NULL DEFAULT 'Default',
        section_order TEXT NOT NULL,
        created_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE media_assets (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        file_path     TEXT NOT NULL,
        media_type    TEXT NOT NULL,
        mime_type     TEXT NOT NULL,
        width         INTEGER,
        height        INTEGER,
        duration_ms   INTEGER,
        thumbnail     TEXT,
        created_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE scene_templates (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        layers_json   TEXT NOT NULL,
        created_at    INTEGER NOT NULL,
        updated_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE playlists (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        service_date  TEXT,
        created_at    INTEGER NOT NULL,
        updated_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE playlist_items (
        id            TEXT PRIMARY KEY,
        playlist_id   TEXT NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
        sort_order    INTEGER NOT NULL,
        item_type     TEXT NOT NULL,
        title         TEXT NOT NULL,
        song_id       TEXT REFERENCES songs(id) ON DELETE SET NULL,
        arrangement_id TEXT REFERENCES song_arrangements(id) ON DELETE SET NULL,
        media_id      TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
        content_json  TEXT,
        scene_id      TEXT REFERENCES scene_templates(id) ON DELETE SET NULL,
        background_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL
      )`,
      `CREATE TABLE app_settings (
        key           TEXT PRIMARY KEY,
        value         TEXT NOT NULL
      )`,
      `CREATE INDEX idx_playlist_items_playlist ON playlist_items(playlist_id, sort_order)`,
      `CREATE INDEX idx_songs_title ON songs(title)`,
      `CREATE INDEX idx_media_type ON media_assets(media_type)`,
    ],
  },
  {
    name: '002_bible_tables',
    statements: [
      `CREATE TABLE bible_versions (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        abbreviation  TEXT NOT NULL UNIQUE,
        language      TEXT NOT NULL DEFAULT 'en',
        created_at    INTEGER NOT NULL
      )`,
      `CREATE TABLE bible_verses (
        id            TEXT PRIMARY KEY,
        version_id    TEXT NOT NULL REFERENCES bible_versions(id) ON DELETE CASCADE,
        book          INTEGER NOT NULL,
        chapter       INTEGER NOT NULL,
        verse         INTEGER NOT NULL,
        text          TEXT NOT NULL
      )`,
      `CREATE INDEX idx_bible_verses_ref ON bible_verses(version_id, book, chapter, verse)`,
      `CREATE INDEX idx_bible_verses_search ON bible_verses(text)`,
    ],
  },
  {
    name: '003_bible_fts',
    statements: [
      `CREATE VIRTUAL TABLE IF NOT EXISTS bible_search USING fts5(text, version_id UNINDEXED, book_id UNINDEXED, chapter UNINDEXED, verse UNINDEXED)`,
    ],
  },
  {
    name: '004_themes',
    statements: [
      `CREATE TABLE themes (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        category      TEXT NOT NULL DEFAULT 'general',
        background_type TEXT NOT NULL DEFAULT 'solid',
        background_color TEXT DEFAULT '#000000',
        background_asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
        font_family   TEXT NOT NULL DEFAULT 'Arial',
        font_size     INTEGER NOT NULL DEFAULT 64,
        font_color    TEXT NOT NULL DEFAULT '#ffffff',
        text_align    TEXT NOT NULL DEFAULT 'center',
        line_height   INTEGER NOT NULL DEFAULT 80,
        vertical_align TEXT NOT NULL DEFAULT 'center',
        padding       INTEGER NOT NULL DEFAULT 60,
        drop_shadow   INTEGER NOT NULL DEFAULT 1,
        shadow_color  TEXT NOT NULL DEFAULT '#000000',
        shadow_blur   INTEGER NOT NULL DEFAULT 6,
        created_at    INTEGER NOT NULL,
        updated_at    INTEGER NOT NULL
      )`,
      `CREATE INDEX idx_themes_category ON themes(category)`,
    ],
  },
];
