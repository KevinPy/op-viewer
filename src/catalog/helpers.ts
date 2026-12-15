import type { Encoder, Layer, ModuleDef, ParamDef } from '../types'

/** number → champ numérique · string[] → liste · 'text' → champ texte */
export type Item = string | [label: string, options: string[]] | [label: string, kind: 'text'] | null

export const makeRows = (enc: Encoder[]) => {
  const row = (layer: Layer, ...items: Item[]): ParamDef[] =>
    items.flatMap((it, i) => {
      if (it === null) return []
      if (typeof it === 'string') return [{ encoder: enc[i], layer, label: it }]
      const [label, v] = it
      return [{ encoder: enc[i], layer, label, ...(v === 'text' ? { text: true } : { options: v }) }]
    })
  return {
    turn: (...i: Item[]) => row('turn', ...i),
    tap: (...i: Item[]) => row('tap', ...i),
    shift: (...i: Item[]) => row('shift', ...i),
    shiftTap: (...i: Item[]) => row('shift-tap', ...i),
  }
}

export const mod = (
  id: string,
  label: string,
  params: ParamDef[],
  note?: string,
  layerLabels?: ModuleDef['layerLabels'],
): ModuleDef => ({ id, label, params, note, layerLabels })
