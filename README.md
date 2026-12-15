# op-presets

Presets favoris pour OP–1 field (OP–XY à venir). Vite + React + TypeScript, API Hono, SQLite (`node:sqlite`, Node ≥ 22.13).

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
`src/catalog/op1.ts` — extrait du user guide OP–1 field fw 1.7.0 (REV 10) : ordre des encodeurs bleu / ocre / gris / orange, tap, shift. Ajouter l'OP–XY = nouveau fichier de catalogue + entrée dans `src/catalog/index.ts` (`DeviceId`).

## GitHub Pages
`.github/workflows/deploy.yml` build avec `VITE_BACKEND=local` : pas de serveur, SQLite tourne dans le navigateur (sql.js/WASM) et est sauvegardé en `localStorage` — les données sont donc propres à chaque navigateur. Réglage requis : *Settings → Pages → Source : GitHub Actions*.
