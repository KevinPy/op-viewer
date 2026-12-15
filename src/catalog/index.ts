import type { DeviceCatalog, DeviceId, Mode, ModuleDef, ModuleKind, ModuleState, PresetData, PresetInput } from '../types'
import { op1 } from './op1'

export const catalogs: Record<DeviceId, DeviceCatalog> = { op1 }

export const T_CODES: Record<ModuleKind, string> = { engine: 'T1', envelope: 'T2', fx: 'T3', lfo: 'T4' }

export const modulesFor = (device: DeviceId, mode: Mode, kind: ModuleKind): ModuleDef[] => {
  const c = catalogs[device]
  switch (kind) {
    case 'engine':
      return c.modes[mode].engines
    case 'envelope':
      return [c.modes[mode].envelope]
    case 'fx':
      return c.fx
    case 'lfo':
      return c.lfo
  }
}

export const findModule = (device: DeviceId, mode: Mode, kind: ModuleKind, id: string | null) =>
  id ? modulesFor(device, mode, kind).find((m) => m.id === id) : undefined

export const emptyData = (device: DeviceId, mode: Mode): PresetData => ({
  engine: { id: modulesFor(device, mode, 'engine')[0].id, enabled: true, params: {} },
  envelope: { id: modulesFor(device, mode, 'envelope')[0].id, enabled: true, params: {} },
  fx: { id: null, enabled: false, params: {} },
  lfo: { id: null, enabled: false, params: {} },
})

export const emptyPreset = (device: DeviceId, mode: Mode): PresetInput => ({
  device,
  mode,
  name: '',
  favorite: false,
  tags: [],
  notes: '',
  data: emptyData(device, mode),
})

export const KINDS: ModuleKind[] = ['engine', 'envelope', 'fx', 'lfo']

/** Lignes lisibles pour une fiche de réglages (texte). */
export const describe = (p: PresetInput): string[] =>
  KINDS.flatMap((kind) => {
    const st: ModuleState = p.data[kind]
    const m = findModule(p.device, p.mode, kind, st.id)
    if (!m) return [`${T_CODES[kind]} ${kind}: —`]
    const vals = m.params
      .map((d) => {
        const v = st.params[`${d.layer}.${d.encoder}`]
        return v === null || v === undefined || v === '' ? null : `${d.layer === 'turn' ? '' : d.layer + ' '}${d.encoder} ${d.label}=${v}`
      })
      .filter(Boolean)
    const off = (kind === 'fx' || kind === 'lfo') && !st.enabled ? ' (off)' : ''
    return [`${T_CODES[kind]} ${m.label}${off}${vals.length ? ': ' + vals.join(' · ') : ''}`]
  })
