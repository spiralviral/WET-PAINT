# WET-PAINT

WET-PAINT is a local-first, single-player noir narrative game set in Veyra Quay. Game source is authoritative for story, mechanics, saves and accepted runtime assets.

Integration work is maintained on `integration/studio-monorepo`. Do not develop directly on `main`.

## Requirements

- Node.js 22 or later.
- npm (included with supported Node.js releases).
- A desktop browser for local game play and optional Studio use.

No Gemini/OpenAI API key, OAuth credential, cloud backend or server account is required.

## Independent game setup

```bash
git clone https://github.com/spiralviral/WET-PAINT.git
cd WET-PAINT
git switch integration/studio-monorepo
npm ci --legacy-peer-deps
npm run dev
```

Run the game checks:

```bash
npm run lint
npm test
npm run build
```

## Wet Paint Studio (isolated local application)

Studio dependencies stay inside `tools/wet-paint-studio/` and are not part of the game runtime.

```bash
cd tools/wet-paint-studio
npm ci --legacy-peer-deps
npm test
npm run lint
npm run build
npm run dev
```

Studio uses local workspace persistence and editable source/asset packages. Its package and dependency graph are separate from the game. The migrated Studio package uses its own npm lockfile; the upstream `bun.lock` is retained as source history and is not the CI install contract.

## Local VTracer art pipeline (isolated authoring tool)

VTracer is a separate authoring dependency. It is not imported by the game.

From the repository root:

```bash
npm ci --prefix tools/art-pipeline
npm test --prefix tools/art-pipeline
npm run art:validate
```

Vectorize an immutable original into an unapproved candidate:

```bash
npm run art:vectorize -- --input art-workbench/source/<original-image>.png --profile illustration
```

Candidates belong in `art-workbench/generated/`. Review the output against its unchanged source at native size and actual game display sizes. Only deliberately approved work may be promoted:

```bash
npm run art:promote -- --input art-workbench/generated/<candidate>.svg --id <approved-unique-id> --description "<description>"
npm run art:validate
npm run build
```

Successful conversion is not visual approval. Promotion and runtime renderer mapping are separate decisions. Koru vector art and rejected dither, stipple, engraving and threshold treatments must not enter accepted assets.

## Project records

- [Repository engineering audit](docs/REPOSITORY_ENGINEERING_AUDIT.md)
- [Integration status](docs/INTEGRATION_STATUS.md)
- [Integration decisions](docs/INTEGRATION_DECISIONS.md)
- [Integration execution plan](docs/INTEGRATION_EXECUTION_PLAN.md)
- [Final integration audit](docs/FINAL_INTEGRATION_AUDIT.md)
- [Final game verification](docs/FINAL_GAME_VERIFICATION.md)
- [Saltline Underdrains production report](docs/SALTLINE_ART_PRODUCTION_REPORT.md)
- [Art pipeline policy](ART_PIPELINE.md)
- [Art pipeline setup and usage](tools/art-pipeline/README.md)
- [Studio setup and roadmap](tools/wet-paint-studio/README.md)

## Production boundaries

The root art manifest remains the approval registry. No Saltline scene illustration is currently accepted. The Saltline map is an authoring/parity mirror; the game-owned rescue state remains authoritative. Human visual inspection, uninterrupted campaign play and final narrative/gameplay sign-off are separate release gates.
