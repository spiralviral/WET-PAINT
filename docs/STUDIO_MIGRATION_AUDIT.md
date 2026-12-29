# WET-PAINT Studio Migration Audit

This report is generated only after the pinned Studio migration, committed-lockfile installs, tests, TypeScript, builds, 500-line checks and Chromium desktop/mobile smoke pass.

WET-PAINT source commit: 3e258ca5775d2537859da7cad2f68d73cc0bf590
Studio source repository: spiralviral/wet-paint-studio
Studio source branch at pin: main
Studio source commit: 2166fdcc9a3090b4a03a3198614bea36a81d2558
Generated canon commit: 3e258ca5775d2537859da7cad2f68d73cc0bf590
Source manifest SHA-256: 932e5e47021cc1a4dd841502f89e5c4068cdcca612df5f43eefced9157b58a70
Scanned source files: 105
Added: 90 · changed: 15 · removed: 0
Hash mismatches: 0 · missing snapshots: 90 · stale snapshots: 0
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