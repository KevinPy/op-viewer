import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import { useTheme } from './theme'
import { DEVICES, emptyPreset, findModule, modulesFor } from './catalog'
import { PresetEditor } from './components/PresetEditor'
import { TracksView } from './components/TracksView'
import type { DeviceId, Mode, Preset, PresetInput, Track } from './types'

type Sel = number | 'new' | null

export default function App() {
  const [device, setDevice] = useState<DeviceId>(() => (localStorage.getItem('op-presets.device') as DeviceId | null) ?? 'op1')
  const [view, setView] = useState<'presets' | 'tracks'>('presets')
  const [presets, setPresets] = useState<Preset[]>([])
  const [tracks, setTracks] = useState<Track[]>([])
  const [sel, setSel] = useState<Sel>(null)
  const [newMode, setNewMode] = useState<Mode>('synth')
  const [q, setQ] = useState('')
  const [mode, setMode] = useState<Mode | ''>('')
  const [engine, setEngine] = useState('')
  const [favOnly, setFavOnly] = useState(false)
  const [error, setError] = useState('')
  const [theme, toggleTheme] = useTheme()

  useEffect(() => {
    Promise.all([api.presets(), api.tracks()])
      .then(([p, t]) => (setPresets(p), setTracks(t)))
      .catch((e) => setError(e.message))
  }, [])

  const reloadTracks = () => api.tracks().then(setTracks)

  const changeDevice = (d: DeviceId) => {
    localStorage.setItem('op-presets.device', d)
    setDevice(d)
    setSel(null)
    setEngine('')
  }

  const engines = useMemo(
    () => (mode ? modulesFor(device, mode, 'engine') : [...modulesFor(device, 'synth', 'engine'), ...modulesFor(device, 'drum', 'engine')]),
    [device, mode],
  )

  const shown = presets.filter((p) => {
    if (p.device !== device) return false
    if (mode && p.mode !== mode) return false
    if (favOnly && !p.favorite) return false
    if (engine && p.data.engine?.id !== engine) return false
    const s = q.trim().toLowerCase()
    return !s || [p.name, p.notes, ...p.tags].some((x) => x.toLowerCase().includes(s))
  })

  const current = typeof sel === 'number' ? presets.find((p) => p.id === sel) : undefined

  const upsert = (p: Preset) => setPresets((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [...l, p]))

  const onSave = async (input: PresetInput) => {
    const saved = current ? await api.updatePreset(current.id, input) : await api.createPreset(input)
    upsert(saved)
    setSel(saved.id)
  }

  const onDuplicate = async (input: PresetInput) => {
    const saved = await api.createPreset(input)
    upsert(saved)
    setSel(saved.id)
  }

  const onDelete = async () => {
    if (!current) return
    await api.deletePreset(current.id)
    setPresets((l) => l.filter((x) => x.id !== current.id))
    setSel(null)
    reloadTracks()
  }

  const onTrackChange = (t: Track | { deleted: number }) =>
    setTracks((l) => ('deleted' in t ? l.filter((x) => x.id !== t.deleted) : l.some((x) => x.id === t.id) ? l.map((x) => (x.id === t.id ? t : x)) : [t, ...l]))

  return (
    <div className="app">
      <nav>
        <strong>presets</strong>
        <select value={device} onChange={(e) => changeDevice(e.target.value as DeviceId)} aria-label="appareil">
          {DEVICES.map((d) => (
            <option key={d.id} value={d.id}>{d.label}</option>
          ))}
        </select>
        <button className={view === 'presets' ? 'active' : ''} onClick={() => setView('presets')}>Presets</button>
        <button className={view === 'tracks' ? 'active' : ''} onClick={() => setView('tracks')}>Tracks</button>
        {error && <span className="error">{error}</span>}
        <span className="spacer" />
        <button onClick={toggleTheme} title="thème" aria-label="changer de thème">{theme === 'dark' ? '☀ light' : '☾ dark'}</button>
      </nav>

      {view === 'tracks' ? (
        <TracksView key={device} device={device} tracks={tracks.filter((t) => t.device === device)} presets={presets} onChange={onTrackChange} />
      ) : (
        <div className="presets">
          <aside>
            <div className="filters">
              <input placeholder="rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="seg">
                {(['', 'synth', 'drum'] as const).map((m) => (
                  <button key={m} className={mode === m ? 'active' : ''} onClick={() => (setMode(m), setEngine(''))}>
                    {m || 'all'}
                  </button>
                ))}
              </div>
              <select value={engine} onChange={(e) => setEngine(e.target.value)}>
                <option value="">tous les moteurs</option>
                {engines.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
              <label className="toggle">
                <input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} /> favoris
              </label>
            </div>
            <div className="new">
              <select value={newMode} onChange={(e) => setNewMode(e.target.value as Mode)}>
                <option>synth</option>
                <option>drum</option>
              </select>
              <button className="primary" onClick={() => setSel('new')}>+ nouveau preset</button>
            </div>
            <ul>
              {shown.map((p) => (
                <li key={p.id} className={p.id === sel ? 'active' : ''} onClick={() => setSel(p.id)}>
                  <span>{p.favorite ? '★ ' : ''}{p.name}</span>
                  <small>
                    {p.mode} · {findModule(p.device, p.mode, 'engine', p.data.engine?.id)?.label}
                    {p.tags.length ? ` · ${p.tags.join(', ')}` : ''}
                  </small>
                </li>
              ))}
              {!shown.length && <li className="empty">aucun preset</li>}
            </ul>
          </aside>

          <main>
            {sel === 'new' ? (
              <PresetEditor key={`new-${device}-${newMode}`} initial={emptyPreset(device, newMode)} onSave={onSave} />
            ) : current ? (
              <PresetEditor key={current.id} initial={current} onSave={onSave} onDelete={onDelete} onDuplicate={onDuplicate} />
            ) : (
              <p className="empty">Sélectionne ou crée un preset.</p>
            )}
          </main>
        </div>
      )}
    </div>
  )
}
