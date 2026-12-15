import type { DeviceId, Layer, LayoutEntry, Mode, ModuleState, ParamDef } from '../types'
import { paramKey } from '../types'
import { catalogs, findModule, modulesFor } from '../catalog'

const LAYERS: { id: Layer; label: string }[] = [
  { id: 'turn', label: 'turn' },
  { id: 'tap', label: 'tap' },
  { id: 'shift', label: 'shift + turn' },
  { id: 'shift-tap', label: 'shift + tap' },
]

interface Props {
  device: DeviceId
  mode: Mode
  entry: LayoutEntry
  state: ModuleState
  onChange: (s: ModuleState) => void
}

export function ModuleCard({ device, mode, entry, state, onChange }: Props) {
  const { kind, optional = false } = entry
  const encoders = catalogs[device].encoders
  const options = modulesFor(device, mode, kind)
  const def = findModule(device, mode, kind, state.id)

  const select = (id: string) =>
    onChange(id ? { id, enabled: true, params: {} } : { id: null, enabled: false, params: {} })

  const setParam = (p: ParamDef, raw: string) => {
    const v = p.options || p.text ? raw || null : raw === '' ? null : Number(raw)
    onChange({ ...state, params: { ...state.params, [paramKey(p)]: v } })
  }

  const layers = def ? LAYERS.filter((l) => def.params.some((p) => p.layer === l.id)) : []

  return (
    <section className={`card${optional && def && !state.enabled ? ' off' : ''}`}>
      <header>
        <span className="tcode">{entry.code}</span>
        <h3>{entry.title}</h3>
        {options.length > 1 || optional ? (
          <select value={state.id ?? ''} onChange={(e) => select(e.target.value)}>
            {optional && <option value="">— none —</option>}
            {options.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        ) : (
          <span className="fixed">{def?.label}</span>
        )}
        {optional && def && (
          <label className="toggle">
            <input type="checkbox" checked={state.enabled} onChange={(e) => onChange({ ...state, enabled: e.target.checked })} />
            on
          </label>
        )}
      </header>

      {def && (
        <>
          <div className="enc-grid">
            <span />
            {encoders.map((e) => (
              <span key={e.id} className={`enc-head ${e.id}`}>
                {e.label}
              </span>
            ))}
            {layers.map((l) => (
              <Row key={l.id} label={def.layerLabels?.[l.id] ?? l.label}>
                {encoders.map(({ id: e }) => {
                  const p = def.params.find((x) => x.layer === l.id && x.encoder === e)
                  if (!p) return <span key={e} className="cell empty" />
                  const v = state.params[paramKey(p)]
                  return (
                    <label key={e} className={`cell ${e}`}>
                      <span>{p.label}</span>
                      {p.options ? (
                        <select value={(v as string) ?? ''} onChange={(ev) => setParam(p, ev.target.value)}>
                          <option value="">—</option>
                          {p.options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : p.text ? (
                        <input type="text" placeholder="—" value={(v as string | null) ?? ''} onChange={(ev) => setParam(p, ev.target.value)} />
                      ) : (
                        <input type="number" inputMode="decimal" placeholder="—" value={(v as number | null) ?? ''} onChange={(ev) => setParam(p, ev.target.value)} />
                      )}
                    </label>
                  )
                })}
              </Row>
            ))}
          </div>
          {def.note && <p className="note">{def.note}</p>}
        </>
      )}
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span className="layer">{label}</span>
      {children}
    </>
  )
}
