/**
 * Catalogue OP-1 field — source : user guide firmware 1.7.0 (REV 10).
 * Ordre des paramètres = ordre des encodeurs : bleu, ocre, gris, orange.
 * `null` = encodeur sans paramètre pour cette couche.
 */
import type { DeviceCatalog } from '../types'
import { makeRows, mod } from './helpers'

const { turn, tap, shift, shiftTap } = makeRows(['blue', 'ochre', 'gray', 'orange'])

const DEST = ['synth engine', 'envelope', 'fx', 'main']

// ─── T1 · synth engines ──────────────────────────────────────────────────────
const synthEngines: ReturnType<typeof mod>[] = [
  mod('amp', 'amp', turn('volume', 'compressor', 'tone', 'overdrive'), 'Écran lié à la source input. T2 sur cet écran = tuner.'),
  mod('cluster', 'cluster', turn('wave number', 'wave envelope', 'spread', 'unitor')),
  mod('digital', 'digital', turn('wave shaper', 'octave', 'detune and ring modulation', 'digitalness')),
  mod(
    'dimension',
    'dimension',
    turn(
      ['waveform', ['noise', 'pulse', 'square', 'saw', 'saw + sub']],
      'modulation',
      'filter cutoff frequency',
      'filter resonance',
    ),
    'Liste des formes d’onde lue sur l’écran du guide.',
  ),
  mod('dna', 'dna', turn('filter', 'wave number', 'wave modifier', 'noise')),
  mod('drwave', 'dr wave', turn('wave type and length', 'filter', 'phase', 'chorus')),
  mod(
    'dsynth',
    'dsynth',
    [
      ...turn('env crossfader', 'waveform (osc 1)', 'envelope (osc 1)', 'cross modulation'),
      ...shift('frequency (osc 2)', 'waveform (osc 2)', 'envelope (osc 2)', 'filter cutoff frequency'),
    ],
    'Shift = oscillateur 2 + filtre.',
  ),
  mod('fm', 'fm', turn('fm amount', 'frequency', 'topology', 'detune')),
  mod('phase', 'phase', turn('phase shift', 'distortion amount', 'phase filter', 'phase tilt')),
  mod('pulse', 'pulse', turn('filter', 'amplitude', 'second pulse', 'modulation')),
  mod(
    'sampler',
    'sampler',
    [
      ...turn('start', 'loop in', 'loop out', 'end'),
      ...shift(['direction', ['forward', 'reverse']], 'fine tune', 'loop fade', 'gain'),
    ],
    'Tap sur un encodeur = vue zoom (start / loop in / loop out / end).',
  ),
  mod('string', 'string', turn('tension', 'decay', 'detune', 'impulse')),
  mod('voltage', 'voltage', turn('modulation', 'ground noise', 'phase filter', 'detune')),
  mod('vocoder', 'vocoder', turn('waveform', 'formant', 'bands', 'mix'), 'Utilise la source input sélectionnée (sauf in-out).'),
]

const synthEnvelope = mod(
  'envelope',
  'envelope (adsr)',
  [...turn('attack', 'decay', 'sustain', 'release'), ...shift('play mode', 'portamento', 'bend range', 'volume')],
  'Shift = play mode patch settings.',
)

// ─── T1 · drum engines ───────────────────────────────────────────────────────
const drumEngines: ReturnType<typeof mod>[] = [
  mod(
    'drum-sampler',
    'drum sampler',
    [
      ...turn('tuning', 'in point', 'out point', 'play mode'),
      ...tap('fine tuning'),
      ...shift(['direction', ['forward', 'reverse']], 'panning', 'fade amount', 'gain'),
      ...shiftTap(null, ['channels', ['stereo L+R', 'stacked A+B']], 'attack / release'),
    ],
    'Réglages par touche du clavier. Tap ocre/gris = zoom in/out point.',
  ),
  mod(
    'dbox',
    'dbox',
    [
      ...turn('pitch (osc 1)', 'waveform (osc 1)', 'envelope (osc 1)', 'cross modulation'),
      ...shift('pitch (osc 2)', 'waveform (osc 2)', 'envelope (osc 2)', 'filter cutoff frequency'),
    ],
    'Réglages par touche du clavier. Shift = oscillateur 2 + filtre.',
  ),
]

const drumEnvelope = mod('drum-envelope', 'drum envelope', turn('attack', 'gain', 'release', 'timing'), 'Processeur de transitoires.')

// ─── T3 · effets (communs synth / drum) ──────────────────────────────────────
const fx: ReturnType<typeof mod>[] = [
  mod('cwo', 'cwo', turn('frequency', 'delay', 'feedback', 'sideband')),
  mod('delay', 'delay', turn('range', 'speed', 'feedback', 'level')),
  mod('fazer', 'fazer', turn('frequency', 'feedback', 'speed', 'depth')),
  mod('grid', 'grid', turn('x size', 'y size', 'z feedback', 'mix')),
  mod('mother', 'mother', turn('distance', 'gate', 'color', 'mix')),
  mod('nitro', 'nitro', turn('frequency (lows)', 'filter follow', 'feedback', 'frequency (highs)')),
  mod('phone', 'phone', turn('tone', 'gsm', 'baud', 'telemetry')),
  mod('punch', 'punch', turn('frequency', 'punch', 'rounds', 'power')),
  mod('spring', 'spring', turn('tone', 'turns', 'damping', 'mix')),
  mod('terminal', 'terminal', turn('rate', 'bits', 'model', 'mix')),
]

// ─── T4 · LFO (communs synth / drum) ─────────────────────────────────────────
const lfo: ReturnType<typeof mod>[] = [
  mod('random-lfo', 'random lfo', [
    ...turn('speed', 'amount', ['destination', DEST], 'envelope'),
    ...tap(null, null, null, 'parameter'),
  ]),
  mod('element-lfo', 'element lfo', turn(
    ['source', ['g-force', 'external input', 'envelope', 'sum']],
    'amount',
    ['destination', DEST],
    'parameter',
  ), 'External input : mic / line in / radio / usb (réglé dans l’écran input).'),
  mod('midi-lfo', 'midi lfo', [
    ...turn('parameter 1', 'parameter 2', 'parameter 3', 'parameter 4'),
    ...shift('destination 1', 'destination 2', 'destination 3', 'destination 4'),
  ], 'Reçoit les MIDI CC 1–4.'),
  mod('tremolo-lfo', 'tremolo lfo', [
    ...turn('speed', 'pitch amount', 'volume level', 'envelope'),
    ...shift('speed fine', null, null, ['lfo shape', ['sine', 'saw', 'exp', 'square', 'blip']]),
  ], 'Les valeurs peuvent être négatives (forme d’onde inversée).'),
  mod('value-lfo', 'value lfo', [
    ...turn('speed', 'amount', ['destination', DEST], 'parameter'),
    ...tap(['lfo shape', ['square', 'ramp', 'saw', 'sine']]),
    ...shift('speed fine'),
  ], 'Le paramètre destination propose LFO synchro à la note ou libre (tempo interne).'),
  mod('velocity-lfo', 'velocity lfo', turn('destination amount', 'volume amount', ['destination', DEST], 'parameter')),
]

export const op1: DeviceCatalog = {
  id: 'op1',
  label: 'OP–1 field',
  encoders: [
    { id: 'blue', label: 'blue' },
    { id: 'ochre', label: 'ochre' },
    { id: 'gray', label: 'gray' },
    { id: 'orange', label: 'orange' },
  ],
  layout: [
    { kind: 'engine', code: 'T1', title: 'engine' },
    { kind: 'envelope', code: 'T2', title: 'envelope' },
    { kind: 'fx', code: 'T3', title: 'fx', optional: true },
    { kind: 'lfo', code: 'T4', title: 'lfo', optional: true },
  ],
  slotTitle: { synth: 'synth · touches 1–8', drum: 'drum · touches 1–8' },
  modes: {
    synth: { engine: synthEngines, envelope: [synthEnvelope], fx, lfo },
    drum: { engine: drumEngines, envelope: [drumEnvelope], fx, lfo },
  },
}
