import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { existsSync } from 'node:fs'
import { db } from './db'
import { catalogs } from '../src/catalog'
import type { Preset, PresetInput, Track, TrackSlot } from '../src/types'

type Row = Record<string, any>

const toPreset = (r: Row): Preset => ({
  id: r.id,
  device: r.device,
  mode: r.mode,
  name: r.name,
  favorite: !!r.favorite,
  tags: JSON.parse(r.tags),
  notes: r.notes,
  data: JSON.parse(r.data),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const parseInput = (b: any): PresetInput | string => {
  if (!b || typeof b.name !== 'string' || !b.name.trim()) return 'name required'
  if (b.mode !== 'synth' && b.mode !== 'drum') return 'invalid mode'
  if (b.device !== 'op1' && b.device !== 'opxy') return 'invalid device'
  if (!b.data || typeof b.data !== 'object' || !b.data.engine) return 'invalid data'
  return {
    device: b.device,
    mode: b.mode,
    name: b.name.trim(),
    favorite: !!b.favorite,
    tags: Array.isArray(b.tags) ? b.tags.map(String) : [],
    notes: typeof b.notes === 'string' ? b.notes : '',
    data: b.data,
  }
}

const app = new Hono()

// ─── presets ────────────────────────────────────────────────────────────────
app.get('/api/presets', (c) => {
  const rows = db.prepare('SELECT * FROM presets ORDER BY favorite DESC, name COLLATE NOCASE').all() as Row[]
  return c.json(rows.map(toPreset))
})

app.post('/api/presets', async (c) => {
  const p = parseInput(await c.req.json())
  if (typeof p === 'string') return c.json({ error: p }, 400)
  const r = db
    .prepare('INSERT INTO presets (device, mode, name, favorite, tags, notes, data) VALUES (?,?,?,?,?,?,?)')
    .run(p.device, p.mode, p.name, +p.favorite, JSON.stringify(p.tags), p.notes, JSON.stringify(p.data))
  return c.json(toPreset(db.prepare('SELECT * FROM presets WHERE id=?').get(r.lastInsertRowid) as Row), 201)
})

app.put('/api/presets/:id', async (c) => {
  const p = parseInput(await c.req.json())
  if (typeof p === 'string') return c.json({ error: p }, 400)
  const r = db
    .prepare(
      `UPDATE presets SET device=?, mode=?, name=?, favorite=?, tags=?, notes=?, data=?, updated_at=datetime('now') WHERE id=?`,
    )
    .run(p.device, p.mode, p.name, +p.favorite, JSON.stringify(p.tags), p.notes, JSON.stringify(p.data), c.req.param('id'))
  if (!r.changes) return c.json({ error: 'not found' }, 404)
  return c.json(toPreset(db.prepare('SELECT * FROM presets WHERE id=?').get(c.req.param('id')) as Row))
})

app.delete('/api/presets/:id', (c) => {
  db.prepare('DELETE FROM presets WHERE id=?').run(c.req.param('id'))
  return c.body(null, 204)
})

// ─── tracks ─────────────────────────────────────────────────────────────────
const loadTracks = (id?: string): Track[] => {
  const tracks = (id
    ? db.prepare('SELECT * FROM tracks WHERE id=?').all(id)
    : db.prepare('SELECT * FROM tracks ORDER BY id DESC').all()) as Row[]
  const slots = db.prepare('SELECT * FROM track_slots ORDER BY mode, slot').all() as Row[]
  return tracks.map((t) => ({
    id: t.id,
    device: t.device,
    name: t.name,
    notes: t.notes,
    createdAt: t.created_at,
    slots: slots
      .filter((s) => s.track_id === t.id)
      .map((s): TrackSlot => ({ mode: s.mode, slot: s.slot, presetId: s.preset_id })),
  }))
}

app.get('/api/tracks', (c) => c.json(loadTracks()))

app.post('/api/tracks', async (c) => {
  const b: any = await c.req.json()
  if (typeof b?.name !== 'string' || !b.name.trim()) return c.json({ error: 'name required' }, 400)
  const device = b.device === 'opxy' ? 'opxy' : 'op1'
  const r = db.prepare('INSERT INTO tracks (name, notes, device) VALUES (?,?,?)').run(b.name.trim(), String(b.notes ?? ''), device)
  return c.json(loadTracks(String(r.lastInsertRowid))[0], 201)
})

app.put('/api/tracks/:id', async (c) => {
  const b: any = await c.req.json()
  if (typeof b?.name !== 'string' || !b.name.trim()) return c.json({ error: 'name required' }, 400)
  const r = db.prepare('UPDATE tracks SET name=?, notes=? WHERE id=?').run(b.name.trim(), String(b.notes ?? ''), c.req.param('id'))
  if (!r.changes) return c.json({ error: 'not found' }, 404)
  return c.json(loadTracks(c.req.param('id'))[0])
})

app.delete('/api/tracks/:id', (c) => {
  db.prepare('DELETE FROM tracks WHERE id=?').run(c.req.param('id'))
  return c.body(null, 204)
})

app.put('/api/tracks/:id/slots/:mode/:slot', async (c) => {
  const { id, mode, slot } = c.req.param()
  const n = Number(slot)
  if ((mode !== 'synth' && mode !== 'drum') || !Number.isInteger(n) || n < 1 || n > 8) return c.json({ error: 'invalid slot' }, 400)
  const { presetId } = (await c.req.json()) as { presetId: number | null }
  if (presetId === null) {
    db.prepare('DELETE FROM track_slots WHERE track_id=? AND mode=? AND slot=?').run(id, mode, n)
  } else {
    const p = db.prepare('SELECT mode FROM presets WHERE id=?').get(presetId) as Row | undefined
    if (!p || p.mode !== mode) return c.json({ error: 'preset not found or wrong mode' }, 400)
    const t = db.prepare('SELECT device FROM tracks WHERE id=?').get(id) as Row | undefined
    if (t && catalogs[t.device as keyof typeof catalogs]?.singleGrid) db.prepare('DELETE FROM track_slots WHERE track_id=? AND slot=?').run(id, n)
    db.prepare('INSERT OR REPLACE INTO track_slots (track_id, mode, slot, preset_id) VALUES (?,?,?,?)').run(id, mode, n, presetId)
  }
  const t = loadTracks(id)[0]
  return t ? c.json(t) : c.json({ error: 'not found' }, 404)
})

// ─── front (build de prod) ──────────────────────────────────────────────────
if (existsSync('dist')) {
  app.use('/*', serveStatic({ root: './dist' }))
  app.get('*', serveStatic({ path: './dist/index.html' }))
}

const port = Number(process.env.PORT ?? 3001)
serve({ fetch: app.fetch, port }, () => console.log(`api on http://localhost:${port}`))
