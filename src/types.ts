export type DeviceId = 'op1' // 'opxy' plus tard
export type Mode = 'synth' | 'drum'
export type ModuleKind = 'engine' | 'envelope' | 'fx' | 'lfo'

/** Les 4 encodeurs, de gauche à droite */
export type Encoder = 'blue' | 'ochre' | 'gray' | 'orange'
/** turn: rotation · tap: clic · shift: shift + rotation · shift-tap: shift + clic */
export type Layer = 'turn' | 'tap' | 'shift' | 'shift-tap'

export interface ParamDef {
  encoder: Encoder
  layer: Layer
  label: string
  /** liste de choix connus ; sinon valeur numérique libre (telle qu'affichée par l'OP-1) */
  options?: string[]
}

export interface ModuleDef {
  id: string
  label: string
  params: ParamDef[]
  note?: string
}

export interface ModeCatalog {
  engines: ModuleDef[]
  envelope: ModuleDef
}

export interface DeviceCatalog {
  id: DeviceId
  label: string
  modes: Record<Mode, ModeCatalog>
  fx: ModuleDef[]
  lfo: ModuleDef[]
}

export type ParamValue = number | string | null

export interface ModuleState {
  id: string | null
  enabled: boolean
  /** clé = `${layer}.${encoder}` */
  params: Record<string, ParamValue>
}

export interface PresetData {
  engine: ModuleState
  envelope: ModuleState
  fx: ModuleState
  lfo: ModuleState
}

export interface PresetInput {
  device: DeviceId
  mode: Mode
  name: string
  favorite: boolean
  tags: string[]
  notes: string
  data: PresetData
}

export interface Preset extends PresetInput {
  id: number
  createdAt: string
  updatedAt: string
}

export interface TrackSlot {
  mode: Mode
  slot: number // 1..8
  presetId: number
}

export interface Track {
  id: number
  name: string
  notes: string
  createdAt: string
  slots: TrackSlot[]
}

export const paramKey = (p: Pick<ParamDef, 'layer' | 'encoder'>) => `${p.layer}.${p.encoder}`
