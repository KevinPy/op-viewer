/** Backend 100 % navigateur : SQLite (sql.js / WASM) persisté en localStorage. Utilisé pour GitHub Pages. */
import initSqlJs, { type Database } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import type { Mode, Preset, PresetInput, Track } from '../types'
import type { httpApi } from './http'
import { catalogs } from '../catalog'

const KEY = 'op-presets.sqlite'

const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS presets (
  id INTEGER PRIMARY KEY AUTOINCREMENT, device TEXT NOT NULL DEFAULT 'op1',
  mode TEXT NOT NULL CHECK (mode IN ('synth','drum')), name TEXT NOT NULL,
  favorite INTEGER NOT NULL DEFAULT 0, tags TEXT NOT NULL DEFAULT '[]', notes TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS track_slots (
  track_id INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('synth','drum')), slot INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 8),
  preset_id INTEGER NOT NULL REFERENCES presets(id) ON DELETE CASCADE,
  PRIMARY KEY (track_id, mode, slot));
`

const toB64 = (u: Uint8Array) => btoa(Array.from(u, (b) => String.fromCharCode(b)).join(''))
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

const SQL = await initSqlJs({ locateFile: () => wasmUrl })
const saved = localStorage.getItem(KEY)
const db: Database = new SQL.Database(saved ? fromB64(saved) : undefined)
db.exec(SCHEMA)

const persist = () => localStorage.setItem(KEY, toB64(db.export()))

type Row = Record<string, any>
const all = (sql: string, params: (string | number | null)[] = []): Row[] => {
  const st = db.prepare(sql)
  st.bind(params)
  const rows: Row[] = []
  while (st.step()) rows.push(st.getAsObject())
  st.free()
  return rows
}
if (!all('PRAGMA table_info(tracks)').some((c) => c.name === 'device')) db.exec("ALTER TABLE tracks ADD COLUMN device TEXT NOT NULL DEFAULT 'op1'")

const run = (sql: string, params: (string | number | null)[] = []) => {
  db.run(sql, params)
  const changes = db.getRowsModified()
  const id = all('SELECT last_insert_rowid() AS id')[0].id as number
  persist()
  return { changes, id }
}

const toPreset = (r: Row): Preset => ({
  id: r.id, device: r.device, mode: r.mode, name: r.name, favorite: !!r.favorite,
  tags: JSON.parse(r.tags), notes: r.notes, data: JSON.parse(r.data),
  createdAt: r.created_at, updatedAt: r.updated_at,
})

const loadTracks = (): Track[] => {
  const slots = all('SELECT * FROM track_slots ORDER BY mode, slot')
  return all('SELECT * FROM tracks ORDER BY id DESC').map((t) => ({
    id: t.id, device: t.device, name: t.name, notes: t.notes, createdAt: t.created_at,
    slots: slots.filter((s) => s.track_id === t.id).map((s) => ({ mode: s.mode as Mode, slot: s.slot, presetId: s.preset_id })),
  }))
}
const track = (id: number) => loadTracks().find((t) => t.id === id)!
const presetParams = (p: PresetInput) => [p.device, p.mode, p.name.trim(), +p.favorite, JSON.stringify(p.tags), p.notes, JSON.stringify(p.data)]

export const localApi: typeof httpApi = {
  presets: async () => all('SELECT * FROM presets ORDER BY favorite DESC, name COLLATE NOCASE').map(toPreset),
  createPreset: async (p) => {
    const { id } = run('INSERT INTO presets (device, mode, name, favorite, tags, notes, data) VALUES (?,?,?,?,?,?,?)', presetParams(p))
    return toPreset(all('SELECT * FROM presets WHERE id=?', [id])[0])
  },
  updatePreset: async (id, p) => {
    run(`UPDATE presets SET device=?, mode=?, name=?, favorite=?, tags=?, notes=?, data=?, updated_at=datetime('now') WHERE id=?`, [...presetParams(p), id])
    return toPreset(all('SELECT * FROM presets WHERE id=?', [id])[0])
  },
  deletePreset: async (id) => void run('DELETE FROM presets WHERE id=?', [id]),

  tracks: async () => loadTracks(),
  createTrack: async (name, device) => track(run('INSERT INTO tracks (name, device) VALUES (?,?)', [name.trim(), device]).id),
  updateTrack: async (id, t) => (run('UPDATE tracks SET name=?, notes=? WHERE id=?', [t.name.trim(), t.notes, id]), track(id)),
  deleteTrack: async (id) => void run('DELETE FROM tracks WHERE id=?', [id]),
  setSlot: async (id, mode, slot, presetId) => {
    if (presetId === null) run('DELETE FROM track_slots WHERE track_id=? AND mode=? AND slot=?', [id, mode, slot])
    else {
      if (catalogs[track(id).device].singleGrid) run('DELETE FROM track_slots WHERE track_id=? AND slot=?', [id, slot])
      run('INSERT OR REPLACE INTO track_slots (track_id, mode, slot, preset_id) VALUES (?,?,?,?)', [id, mode, slot, presetId])
    }
    return track(id)
  },
}
