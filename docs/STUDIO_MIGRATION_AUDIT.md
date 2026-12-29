# WET-PAINT Studio Migration Audit

Automated tests, TypeScript, production build, 500-line source audit and Chromium desktop/mobile smoke passed in this run.

WET-PAINT integration source: c2e7a439c74382a32cbe5ea610dbf8e69abeb5ab
Studio source repository: spiralviral/wet-paint-studio
Studio source branch: main
Studio source commit: 2166fdcc9a3090b4a03a3198614bea36a81d2558
Generated canon commit: c2e7a439c74382a32cbe5ea610dbf8e69abeb5ab
Source manifest SHA-256: 9c45bcad7b96d908bc808bddf7d2586629e3ed94a794266d89d00eceb02d26b7
Scanned source files: 104
Added: 89 · changed: 15 · removed: 0
Hash mismatches: 0 · missing snapshots: 89 · stale snapshots: 0
Invalid canon references: 0

## Tool adaptation and limits
- Canon, Character, Rulebook, Chronicle and Game Pack defaults are generated from current WET-PAINT source data.
- Canon sync uses the checked-out working tree at every run and writes only under tools/wet-paint-studio; no manually maintained remote SHA is primary authority.
- Map Studio defaults to 8×8; generic maps remain available. The export separates game-consumed fields from terrain/objective/interactable authoring extensions.
- Pixel Card exports PNG candidate packages; Miniature Studio exports PNG snapshots only, not GLB/GLTF.
- Game Pack apply and backup restore reject stale source-manifest provenance.
- Asset export never approves or promotes work into the active game manifest.

Original Gemini illustrations remain immutable reference material. Rejected Koru vector and dither/stipple/engraving/threshold experiments remain out of runtime assets.

Remaining game integration: terrain, cell obstacles, objectives and interactables remain authoring-only map extensions until separately implemented in game runtime.