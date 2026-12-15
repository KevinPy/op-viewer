export type DeviceId = 'op1' | 'opxy'
export type Mode = 'synth' | 'drum'
export type ModuleKind = 'engine' | 'envelope' | 'filter' | 'fx' | 'lfo'

/** id d'encodeur (OP-1 : blue/ochre/gray/orange · OP-XY : dark/mid/light/white), de gauche à droite */
export type Encoder = string
export interface EncoderDef {
  id: Encoder
  label: string
}
/** turn: rotation · tap: clic · shift: shift + rotation · shift-tap: shift + clic */
export type Layer = 'turn' | 'tap' | 'shift' | 'shift-tap'

export interface ParamDef {
  encoder: Encoder
  layer: Layer
  label: string
  /** liste de choix connus ; sinon valeur numérique libre (telle qu'affichée par l'OP-1) */
  options?: string[]
  /** saisie texte libre (valeur non numérique, non énumérée dans le guide) */
  text?: boolean
}

export interface ModuleDef {
  id: string
  label: string
  params: ParamDef[]
  note?: string
  /** libellés des lignes (par défaut : turn / tap / shift + turn / shift + tap) */
  layerLabels?: Partial<Record<Layer, string>>
}

export interface LayoutEntry {
  kind: ModuleKind
  /** repère sur l'appareil : T1…T4 (OP-1), M1…M4 (OP-XY) */
  code: string
  title: string
  optional?: boolean
}

export interface DeviceCatalog {
  id: DeviceId
  label: string
  encoders: EncoderDef[]
  layout: LayoutEntry[]
  slotTitle: Record<Mode, string>
  /** true : une seule grille de 8 pistes, chaque piste prend un preset synth ou drum */
  singleGrid?: boolean
  modes: Record<Mode, Partial<Record<ModuleKind, ModuleDef[]>>>
}

export type ParamValue = number | string | null

export interface ModuleState {
  id: string | null
  enabled: boolean
  /** clé = `${layer}.${encoder}` */
  params: Record<string, ParamValue>
}

export type PresetData = Partial<Record<ModuleKind, ModuleState>>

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
  device: DeviceId
  name: string
  notes: string
  createdAt: string
  slots: TrackSlot[]
}

export const paramKey = (p: Pick<ParamDef, 'layer' | 'encoder'>) => `${p.layer}.${p.encoder}`
