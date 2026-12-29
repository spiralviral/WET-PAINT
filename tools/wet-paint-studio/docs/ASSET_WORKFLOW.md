# WET-PAINT Studio Asset Workflow

## 1. Author

Use a WET-PAINT target ID from the copied game art manifest for scene art. Use WET-PAINT Map Studio for 8×8 tactical layouts; generic maps remain available but are not WET-PAINT encounter exports. Pixel Card and Miniature tools are presentation/export tools, while Character Studio produces structured Studio-side records.

## 2. Save editable source

Keep native editable documents (for example sceneart JSON, wetmap JSON, character JSON and Game Pack JSON) separate from render exports. Local project documents preserve structure for revision.

## 3. Export a candidate package

PNG, SVG, encounter-map JSON, character JSON and Game Pack exports include stable candidate IDs where applicable and provenance linking them to the current WET-PAINT source manifest. The map export separates the currently consumed game contract (coverTiles, exitTiles, enemyUnits, grid size) from authoring extensions (per-cell terrain/obstacles, objectives and interactables).

## 4. Review and promote deliberately

Export does not approve art or change the root art manifest. Review visual quality at game scale, source/provenance, licensing and runtime compatibility. Only approved assets should be added through the separately reviewed root art-pipeline workflow.

Miniature Studio renders with Three.js locally but currently exports a PNG snapshot only. It does not export GLB or GLTF meshes.

## 5. Backup safety

Full backups and automatic snapshots carry the exact source commit and source-manifest hash. A backup created from a stale source manifest is not restorable into the current canon workspace; the old archive remains a historical record rather than being silently reinterpreted.

