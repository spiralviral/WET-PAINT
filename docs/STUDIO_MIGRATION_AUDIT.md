# WET-PAINT Studio Migration Audit

This report is generated only after the pinned Studio migration, committed-lockfile installs, tests, TypeScript, builds, 500-line checks and Chromium desktop/mobile smoke pass.

WET-PAINT source commit: 4e48bbb630955a562a272ee6c6b362f2e6a4822f
Studio source repository: spiralviral/wet-paint-studio
Studio source branch at pin: main
Studio source commit: 2166fdcc9a3090b4a03a3198614bea36a81d2558
Generated canon commit: 4e48bbb630955a562a272ee6c6b362f2e6a4822f
Source manifest SHA-256: baa5ef07a473758287fd4213b1cd978a5aa08f66581f5628309c872124ca1fd5
Scanned source files: 134
Added: 119 · changed: 15 · removed: 0
Hash mismatches: 0 · missing snapshots: 119 · stale snapshots: 0
Invalid canon references: 0

## Tool adaptation and limits
- Canon, Character, Rulebook, Chronicle and Game Pack defaults are generated from current WET-PAINT source data.
- Canon sync reads the triggering WET-PAINT working tree and writes only under tools/wet-paint-studio.
- Map Studio defaults to 8×8; generic maps remain available. The export separates game-consumed fields from terrain/objective/interactable authoring extensions.
- Pixel Card exports PNG candidate packages; Miniature Studio exports PNG snapshots only, not GLB/GLTF.
- Game Pack apply and backup restore reject stale source-manifest provenance.
- Asset export never approves or promotes work into the active game manifest.

Original Gemini illustrations remain immutable reference material. Rejected Koru vector and dither/stipple/engraving/threshold experiments remain out of runtime assets.

Remaining game integration: terrain, cell obstacles, objectives and interactables remain authoring-only map extensions until separately implemented in game runtime.