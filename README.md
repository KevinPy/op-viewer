# op-presets

Presets favoris pour OP–1 field et OP–XY (sélecteur d'appareil dans la barre du haut, thème dark/light). Vite + React + TypeScript, API Hono, SQLite (`node:sqlite`, Node ≥ 22.13).

```
npm install
npm run dev      # web http://localhost:5173 · api :3001 · base data/presets.db
npm run build && npm start   # prod : l'API sert aussi dist/
```

## Modèle
- **Preset** = T1 engine · T2 envelope · T3 FX · T4 LFO (comme sur l'appareil), mode `synth` ou `drum`, favori, tags, notes. Stocké en JSON (`presets.data`), clé de paramètre = `${layer}.${encoder}` (`turn.blue`, `shift.orange`…).
- **Track** = 8 slots synth + 8 slots drum (touches 1–8) pointant vers des presets.
- Valeurs : nombres libres tels qu'affichés par l'OP-1 ; listes (`options`) seulement là où le guide les donne.

## Catalogue
- `src/catalog/op1.ts` — user guide OP–1 field fw 1.7.0 (REV 10) : encodeurs bleu / ocre / gris / orange, tap, shift ; modules T1 engine · T2 envelope · T3 fx · T4 lfo.
- `src/catalog/opxy.ts` — guide OP–XY (app v1.1.0) : encodeurs gris foncé / moyen / clair / blanc ; modules M1 engine · M2 envelopes (amp + filtre + shift) · M3 filter (+ sends) · M4 lfo · FX (référence). Non couverts : multisampler, engine external, preset settings (tuning, width…), liste des types de filtre.
- Un nouvel appareil = un fichier de catalogue + une entrée dans `src/catalog/index.ts`.

## GitHub Pages
`.github/workflows/deploy.yml` build avec `VITE_BACKEND=local` : pas de serveur, SQLite tourne dans le navigateur (sql.js/WASM) et est sauvegardé en `localStorage` — les données sont donc propres à chaque navigateur. Réglage requis : *Settings → Pages → Source : GitHub Actions*.
