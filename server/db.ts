import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const file = process.env.DB_PATH ?? 'data/presets.db'
mkdirSync(dirname(file), { recursive: true })

export const db = new DatabaseSync(file)

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS presets (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  device     TEXT    NOT NULL DEFAULT 'op1',
  mode       TEXT    NOT NULL CHECK (mode IN ('synth','drum')),
  name       TEXT    NOT NULL,
  favorite   INTEGER NOT NULL DEFAULT 0,
  tags       TEXT    NOT NULL DEFAULT '[]',
  notes      TEXT    NOT NULL DEFAULT '',
  data       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tracks (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  notes      TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS track_slots (
  track_id  INTEGER NOT NULL REFERENCES tracks(id)  ON DELETE CASCADE,
  mode      TEXT    NOT NULL CHECK (mode IN ('synth','drum')),
  slot      INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 8),
  preset_id INTEGER NOT NULL REFERENCES presets(id) ON DELETE CASCADE,
  PRIMARY KEY (track_id, mode, slot)
);
`)

const trackCols = db.prepare('PRAGMA table_info(tracks)').all() as { name: string }[]
if (!trackCols.some((c) => c.name === 'device')) db.exec("ALTER TABLE tracks ADD COLUMN device TEXT NOT NULL DEFAULT 'op1'")
