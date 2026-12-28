# WET-PAINT

WET-PAINT is a Vite/React narrative game. Integration work is kept on `integration/studio-monorepo`; do not develop directly on `main`.

## Project tooling

- [Local art pipeline](tools/art-pipeline/README.md) — isolated raster-to-SVG authoring tool. Its VTracer dependency is not imported by the game runtime.
- [Art pipeline policy and validation](ART_PIPELINE.md) — source preservation, provenance, validation and promotion boundaries.
- [Integration status](docs/INTEGRATION_STATUS.md) — repository/branch reconciliation and current workstream status.
- [Integration decisions](docs/INTEGRATION_DECISIONS.md) — architecture and acceptance decisions.
- [Integration execution plan](docs/INTEGRATION_EXECUTION_PLAN.md) — staged work and verification gates.
- [Final game verification](docs/FINAL_GAME_VERIFICATION.md) — game verification results and limitations.

## Game development

```bash
npm install --legacy-peer-deps
npm run dev
npm run lint
npm run build
```

Game implementation and campaign canon must be reconciled before treating this integration branch as a release-ready game build. See the integration status and final verification report.
