import type { DeviceId, Mode, Preset, PresetInput, Track } from '../types'

async function req<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? r.statusText)
  return r.status === 204 ? (undefined as T) : r.json()
}

export const httpApi = {
  presets: () => req<Preset[]>('/api/presets'),
  createPreset: (p: PresetInput) => req<Preset>('/api/presets', 'POST', p),
  updatePreset: (id: number, p: PresetInput) => req<Preset>(`/api/presets/${id}`, 'PUT', p),
  deletePreset: (id: number) => req<void>(`/api/presets/${id}`, 'DELETE'),

  tracks: () => req<Track[]>('/api/tracks'),
  createTrack: (name: string, device: DeviceId) => req<Track>('/api/tracks', 'POST', { name, device }),
  updateTrack: (id: number, t: { name: string; notes: string }) => req<Track>(`/api/tracks/${id}`, 'PUT', t),
  deleteTrack: (id: number) => req<void>(`/api/tracks/${id}`, 'DELETE'),
  setSlot: (id: number, mode: Mode, slot: number, presetId: number | null) =>
    req<Track>(`/api/tracks/${id}/slots/${mode}/${slot}`, 'PUT', { presetId }),
}
