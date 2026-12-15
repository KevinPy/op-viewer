/**
 * Catalogue OP–XY — source : OP–XY guide (PDF, app v1.1.0).
 * Ordre des paramètres = ordre des encodeurs : gris foncé, gris moyen, gris clair, blanc.
 * Toutes les valeurs sont 0–100 sauf mention contraire.
 */
import type { DeviceCatalog } from '../types'
import { makeRows, mod } from './helpers'

const { turn, tap, shift, shiftTap } = makeRows(['dark', 'mid', 'light', 'white'])

// ─── M1 · engines (instrument tracks) ────────────────────────────────────────
const synthEngines = [
  mod('axis', 'axis', turn('tone', 'ratio', 'shape', 'tremolo'), 'FM. Ratio : 0–50 detune, 51–100 quintes ascendantes.'),
  mod('dissolve', 'dissolve', turn('swarm', 'am', 'fm', 'detune')),
  mod('epiano', 'epiano', turn('tone', 'texture', 'punch', 'tine')),
  mod('hardsync', 'hardsync', turn('freq', 'sub', 'noise', 'lowcut')),
  mod('organ', 'organ', turn('type', 'bass', 'tremolo amount', 'tremolo speed')),
  mod('prism', 'prism', turn('shape', 'ratio', 'detune', 'stereo')),
  mod('simple', 'simple', turn('shape', 'pw', 'noise', 'stereo')),
  mod('wavetable', 'wavetable', turn('table', 'position', 'warp', 'drift'), '9 wavetables au choix (knob foncé).'),
  mod(
    'sampler',
    'sampler (one shot synth)',
    [
      ...turn('sample start', 'loop start', 'loop end', 'sample end'),
      ...shift(['direction', ['forward', 'backward']], 'tune', 'loop crossfade', 'sample gain'),
      ...shiftTap(null, null, ['loop type', ['loop forever', 'loop until release', 'loop off']]),
    ],
    'Clic sur un knob = réglage fin. Loop end = sample end → pas de boucle.',
  ),
]

const drumEngines = [
  mod(
    'drum-sampler',
    'drum sampler',
    [
      ...turn('tune', 'sample start', 'sample end', ['play mode', ['key', 'oneshot', 'mute group', 'loop']]),
      ...shift(['direction', ['forward', 'backward']], 'pan', 'sample fade', 'sample gain'),
    ],
    '24 samples one-shot, réglages par touche. Clic sur un knob = réglage fin.',
  ),
]

// ─── M2 · envelopes ──────────────────────────────────────────────────────────
const envelope = mod(
  'envelope',
  'envelopes',
  [
    ...turn('attack', 'decay', 'sustain', 'release'),
    ...tap('attack', 'decay', 'sustain', 'release'),
    ...shift(['play mode', ['poly', 'mono', 'legato']], 'portamento', 'bend range', 'preset volume'),
  ],
  'Clic sur un encodeur = bascule amplitude ↔ filtre.',
  { turn: 'amp envelope', tap: 'filter envelope', shift: 'shift + M2' },
)

// ─── M3 · filtre ─────────────────────────────────────────────────────────────
const filter = mod(
  'filter',
  'filter',
  [
    ...turn('cutoff', 'resonance', 'envelope amount', 'key tracking'),
    ...shift('aux out send', 'tape send', 'fx II send', 'fx III send'),
    ...shiftTap(['filter type', 'text']),
  ],
  'Le type de filtre se choisit avec shift + M3 (liste non détaillée dans le guide).',
  { shift: 'sends (shift)', 'shift-tap': 'type (shift + M3)' },
)

// ─── M4 · LFO ────────────────────────────────────────────────────────────────
const lfo = [
  mod(
    'element-lfo',
    'element lfo',
    turn(['source', ['gyroscope', 'microphone', 'amp envelope', 'sum']], 'amount', ['destination', 'text'], ['parameter', 'text']),
    'Destination = module de la piste ; parameter = encodeur du module.',
  ),
  mod(
    'random-lfo',
    'random lfo',
    [
      ...turn('speed', 'amount', ['destination', 'text'], ['parameter', 'text']),
      ...shift(null, null, 'envelope'),
    ],
    'Speed : anti-horaire = sync tempo, horaire = vitesse continue. Destination « free » : la valeur ne se réinitialise pas à chaque touche.',
  ),
  mod(
    'tremolo-lfo',
    'tremolo lfo',
    [
      ...turn('speed', 'vibrato amount', 'volume amount', 'envelope'),
      ...shift(null, null, null, ['shape', 'text']),
    ],
    'Speed : anti-horaire = sync tempo. Shape : shift + knob blanc (ou clic).',
  ),
  mod(
    'value-lfo',
    'value lfo',
    turn('speed', 'amount', ['destination', 'text'], ['parameter', 'text']),
    'Speed : anti-horaire = sync tempo. Destination « free » : pas de reset à chaque touche.',
  ),
  mod(
    'duck',
    'duck',
    [
      ...turn('source', 'amount', 'hold', 'release'),
      ...tap(['source type', ['audio', 'note']]),
    ],
    'Sidechain : source = instrument 1–8, aux 9–16 ou métronome.',
  ),
]

// ─── FX (pistes FX 7/8, globaux) ─────────────────────────────────────────────
const fx = [
  mod('chorus', 'chorus', turn('rate', 'depth', 'feedback', 'stereo')),
  mod('delay', 'delay', turn('size', 'fine', 'amount', 'dry'), 'Size : 8 valeurs, de micro à insane.'),
  mod('distortion', 'distortion', turn('drive', 'clip', 'low cut', 'high cut')),
  mod('lofi', 'lofi', turn('rate', 'bits', 'quality', 'drift')),
  mod('phaser', 'phaser', turn('frequency', 'depth', 'rate', 'feedback')),
  mod('reverb', 'reverb', turn('size', 'modulation', 'tone', 'dry')),
]

export const opxy: DeviceCatalog = {
  id: 'opxy',
  label: 'OP–XY',
  encoders: [
    { id: 'dark', label: 'dark gray' },
    { id: 'mid', label: 'mid gray' },
    { id: 'light', label: 'light gray' },
    { id: 'white', label: 'white' },
  ],
  layout: [
    { kind: 'engine', code: 'M1', title: 'engine' },
    { kind: 'envelope', code: 'M2', title: 'envelopes' },
    { kind: 'filter', code: 'M3', title: 'filter' },
    { kind: 'lfo', code: 'M4', title: 'lfo', optional: true },
    { kind: 'fx', code: 'FX', title: 'fx (référence)', optional: true },
  ],
  slotTitle: { synth: 'pistes 1–8', drum: 'pistes 1–8' },
  singleGrid: true,
  modes: {
    synth: { engine: synthEngines, envelope: [envelope], filter: [filter], lfo, fx },
    drum: { engine: drumEngines, envelope: [envelope], filter: [filter], lfo, fx },
  },
}
