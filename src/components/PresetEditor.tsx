import { useState } from 'react'
import type { Mode, Preset, PresetInput } from '../types'
import { catalogs, describe, emptyData } from '../catalog'
import { ModuleCard } from './ModuleCard'

interface Props {
  initial: Preset | PresetInput
  onSave: (p: PresetInput) => Promise<void>
  onDelete?: () => Promise<void>
  onDuplicate?: (p: PresetInput) => Promise<void>
}

export function PresetEditor({ initial, onSave, onDelete, onDuplicate }: Props) {
  const [draft, setDraft] = useState<PresetInput>(initial)
  const [dirty, setDirty] = useState(!('id' in initial))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (patch: Partial<PresetInput>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setDirty(true)
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      setDirty(false)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const changeMode = (mode: Mode) => set({ mode, data: emptyData(draft.device, mode) })

  return (
    <div className="editor">
      <div className="bar">
        <button className={`star${draft.favorite ? ' on' : ''}`} title="favori" onClick={() => set({ favorite: !draft.favorite })}>
          {draft.favorite ? '★' : '☆'}
        </button>
        <input className="name" placeholder="nom du preset" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        <div className="seg">
          {(['synth', 'drum'] as const).map((m) => (
            <button key={m} className={draft.mode === m ? 'active' : ''} onClick={() => draft.mode !== m && changeMode(m)}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="meta">
        <input
          placeholder="tags (séparés par des virgules)"
          value={draft.tags.join(', ')}
          onChange={(e) => set({ tags: e.target.value.split(',').map((t) => t.trimStart()) })}
          onBlur={() => set({ tags: draft.tags.map((t) => t.trim()).filter(Boolean) })}
        />
        <textarea placeholder="notes" rows={2} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
      </div>

      {catalogs[draft.device].layout.map((entry) => (
        <ModuleCard
          key={`${draft.mode}-${entry.kind}`}
          device={draft.device}
          mode={draft.mode}
          entry={entry}
          state={draft.data[entry.kind] ?? { id: null, enabled: false, params: {} }}
          onChange={(s) => set({ data: { ...draft.data, [entry.kind]: s } })}
        />
      ))}

      <div className="actions">
        <button className="primary" disabled={busy || !draft.name.trim() || !dirty} onClick={() => run(() => onSave(draft))}>
          {'id' in initial ? 'Enregistrer' : 'Créer'}
        </button>
        {onDuplicate && (
          <button disabled={busy} onClick={() => run(() => onDuplicate({ ...draft, name: `${draft.name} copy`, favorite: false }))}>
            Dupliquer
          </button>
        )}
        <button onClick={() => navigator.clipboard?.writeText([draft.name, ...describe(draft)].join('\n'))}>Copier la fiche</button>
        {onDelete && (
          <button className="danger" disabled={busy} onClick={() => confirm(`Supprimer « ${draft.name} » ?`) && run(onDelete)}>
            Supprimer
          </button>
        )}
        {error && <span className="error">{error}</span>}
      </div>
    </div>
  )
}
