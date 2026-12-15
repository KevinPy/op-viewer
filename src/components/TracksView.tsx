import { useEffect, useState } from 'react'
import { api } from '../api'
import { catalogs, describe, findModule } from '../catalog'
import type { DeviceId, Mode, Preset, Track } from '../types'

interface Props {
  device: DeviceId
  tracks: Track[]
  presets: Preset[]
  onChange: (t: Track | { deleted: number }) => void
}

const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8]

export function TracksView({ device, tracks, presets, onChange }: Props) {
  const [sel, setSel] = useState<number | null>(tracks[0]?.id ?? null)
  const [name, setName] = useState('')
  const single = !!catalogs[device].singleGrid
  const track = tracks.find((t) => t.id === sel)
  const [draft, setDraft] = useState({ name: '', notes: '' })

  useEffect(() => {
    if (track) setDraft({ name: track.name, notes: track.notes })
  }, [track?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const create = async () => {
    if (!name.trim()) return
    const t = await api.createTrack(name, device)
    onChange(t)
    setSel(t.id)
    setName('')
  }

  const assign = async (curMode: Mode, slot: number, v: string) => {
    const m = presets.find((x) => x.id === Number(v))?.mode ?? curMode
    onChange(await api.setSlot(track!.id, m, slot, v ? Number(v) : null))
  }

  const sheet = (t: Track) =>
    [t.name, ...(['synth', 'drum'] as const).flatMap((mode) =>
      SLOTS.flatMap((s) => {
        const p = presets.find((x) => x.id === t.slots.find((sl) => sl.mode === mode && sl.slot === s)?.presetId)
        return p ? [`${mode} ${s} — ${p.name}`, ...describe(p).map((l) => '   ' + l)] : []
      }),
    )].join('\n')

  return (
    <div className="tracks">
      <aside>
        <form onSubmit={(e) => (e.preventDefault(), create())} className="new">
          <input placeholder="nouveau track…" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="primary" disabled={!name.trim()}>+</button>
        </form>
        <ul>
          {tracks.map((t) => (
            <li key={t.id} className={t.id === sel ? 'active' : ''} onClick={() => setSel(t.id)}>
              {t.name}
              <small>{t.slots.length}/{catalogs[device].singleGrid ? 8 : 16}</small>
            </li>
          ))}
        </ul>
      </aside>

      {track ? (
        <div className="track">
          <div className="bar">
            <input className="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <button disabled={!draft.name.trim() || (draft.name === track.name && draft.notes === track.notes)} onClick={async () => onChange(await api.updateTrack(track.id, draft))}>
              Enregistrer
            </button>
            <button onClick={() => navigator.clipboard?.writeText(sheet(track))}>Copier la fiche</button>
            <button
              className="danger"
              onClick={async () => {
                if (!confirm(`Supprimer le track « ${track.name} » ?`)) return
                await api.deleteTrack(track.id)
                onChange({ deleted: track.id })
                setSel(null)
              }}
            >
              Supprimer
            </button>
          </div>
          <textarea rows={2} placeholder="notes (tempo, tonalité…)" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />

          {(single ? (['synth'] as const) : (['synth', 'drum'] as const)).map((mode) => (
            <section key={mode} className="card">
              <header>
                <h3>{catalogs[device].slotTitle[mode]}</h3>
              </header>
              <div className="slots">
                {SLOTS.map((s) => {
                  const cur = track.slots.find((x) => (single || x.mode === mode) && x.slot === s)
                  const p = presets.find((x) => x.id === cur?.presetId)
                  const list = presets.filter((x) => x.device === device && (single || x.mode === mode))
                  return (
                    <div key={s} className="slot">
                      <b>{s}</b>
                      <select value={cur?.presetId ?? ''} onChange={(e) => assign(cur?.mode ?? mode, s, e.target.value)}>
                        <option value="">—</option>
                        {list.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.favorite ? '★ ' : ''}{single ? `${x.mode} · ` : ''}{x.name}
                          </option>
                        ))}
                      </select>
                      {p && (
                        <small>
                          {findModule(p.device, p.mode, 'engine', p.data.engine?.id)?.label}
                          {p.data.fx?.enabled && p.data.fx.id ? ` · ${p.data.fx.id}` : ''}
                          {p.data.lfo?.enabled && p.data.lfo.id ? ` · ${p.data.lfo.id}` : ''}
                        </small>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="empty">Crée un track pour y assigner tes presets aux touches 1–8.</p>
      )}
    </div>
  )
}
