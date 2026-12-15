import type { DeviceCatalog, DeviceId, Mode, ModuleDef, ModuleKind, ModuleState, PresetData, PresetInput } from '../types'
import { op1 } from './op1'
import { opxy } from './opxy'

export const catalogs: Record<DeviceId, DeviceCatalog> = { op1, opxy }
export const DEVICES = Object.values(catalogs).map((c) => ({ id: c.id, label: c.label }))

export const modulesFor = (device: DeviceId, mode: Mode, kind: ModuleKind): ModuleDef[] => catalogs[device].modes[mode][kind] ?? []

export const findModule = (device: DeviceId, mode: Mode, kind: ModuleKind, id: string | null | undefined) =>
  id ? modulesFor(device, mode, kind).find((m) => m.id === id) : undefined

export const emptyData = (device: DeviceId, mode: Mode): PresetData =>
  Object.fromEntries(
    catalogs[device].layout.map((l): [ModuleKind, ModuleState] => [
      l.kind,
      l.optional ? { id: null, enabled: false, params: {} } : { id: modulesFor(device, mode, l.kind)[0].id, enabled: true, params: {} },
    ]),
  )

export const emptyPreset = (device: DeviceId, mode: Mode): PresetInput => ({
  device,
  mode,
  name: '',
  favorite: false,
  tags: [],
  notes: '',
  data: emptyData(device, mode),
})

/** Lignes lisibles pour une fiche de réglages (texte). */
export const describe = (p: PresetInput): string[] =>
  catalogs[p.device].layout.flatMap((l) => {
    const st = p.data[l.kind]
    const m = findModule(p.device, p.mode, l.kind, st?.id)
    if (!st || !m) return [`${l.code} ${l.title}: —`]
    const vals = m.params
      .map((d) => {
        const v = st.params[`${d.layer}.${d.encoder}`]
        return v === null || v === undefined || v === '' ? null : `${d.layer === 'turn' ? '' : d.layer + ' '}${d.encoder} ${d.label}=${v}`
      })
      .filter(Boolean)
    const off = l.optional && !st.enabled ? ' (off)' : ''
    return [`${l.code} ${m.label}${off}${vals.length ? ': ' + vals.join(' · ') : ''}`]
  })
