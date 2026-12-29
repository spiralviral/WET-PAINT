import type { CanonManifest, GamePack, GamePackCanon, ProposedChangeSet, ProposedOperation, SourceFileHash } from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_DATE, PINNED_COMMIT_MESSAGE, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME, PINNED_SOURCE_BRANCH } from '../types/studioCanon';
import { buildManifest } from './gamePackManifest';
export { buildManifest };

export function buildGamePack(
  canon: GamePackCanon,
  studioDrafts: GamePack['studioDrafts'],
  sourceFiles: SourceFileHash[],
  baseCommitSha: string = PINNED_COMMIT_SHA,
  gameVersion: number = PINNED_GAME_VERSION
): GamePack {
  return {
    schemaVersion: GAME_PACK_SCHEMA_VERSION,
    kind: 'wet_paint_game_pack',
    gameVersion,
    manifest: buildManifest(canon, sourceFiles, baseCommitSha, gameVersion),
    storyBibleFile: 'Wet_Paint_story_bible_3e81b42c.md',
    contractsFile: 'contracts.d.ts',
    canon: structuredClone(canon),
    studioDrafts: structuredClone(studioDrafts),
  };
}

export function buildChatGptPrompt(manifest: CanonManifest): string {
  const hashPreview = manifest.files
    .map((f) => `- ${f.path} (sha256:${f.sha256}, ${f.byteLength} bytes)`)
    .join('\n');

  return `# ChatGPT Authoring Prompt — WET-PAINT Game Pack Exchange

You are the design and technical authority for **${manifest.repo}** (set in Veyra Quay).
I have attached the exported Game Pack from **Wet Paint Studio**:
- \`wet-paint-game-pack.json\` (authoritative structured data, schemaVersion \`${manifest.schemaVersion}\`, gameVersion \`${manifest.gameVersion}\`)
- \`Wet_Paint_story_bible_3e81b42c.md\` (exact read-only Story Bible — never treat Markdown as a mutation patch)
- \`WORLD_CANON.md\` (governing world, naming, and setting rules; read-only)
- \`playable-story-source.json\` (read-only, commit-pinned TypeScript source for playable chapters and endings; never import this as a mutation patch)
- \`manifest.json\` (pinned branch \`${manifest.sourceBranch}\`, commit \`${manifest.sourceCommitSha}\`, and full SHA-256 hashes)
- \`contracts.d.ts\` (TypeScript contracts from the same game commit)

## Hard Rules (Must Follow)
1. **Never invent a new clue, lie, or ending.** Work strictly within established canon unless I explicitly ask for provisional concepts.
2. Preserve the Story Bible voice: short, concrete sentences; jokes come from people and institutions; every character wants something right now.
3. Respect exact game numbers: 6 traits (\`-10..+10\`), 4 skills (\`eye, mouth, hands, legs\`), 10 starting Composure, 10 Pocket slots, d6 Scar table (6 scars), Trust \`0–10\`, 29 starting witnesses, 5 chapters, 5 City Locations, 4 Relics, 3 Canvases, 3 Encounter modes (\`menu, grid, cards\`), 5 Endings, and 5 Replay modes (including \`standard\`).
4. Do **not** output executable code, \`eval\`, or Markdown diffs as the import payload.
5. Return **ONLY** a valid JSON \`ProposedChangeSet\` block matching this exact contract so I can import, inspect field-level diffs, approve/reject individual operations, and apply safely inside Wet Paint Studio:

\`\`\`json
{
  "schemaVersion": "${manifest.schemaVersion}",
  "kind": "wet_paint_change_set",
  "baseRepo": "${manifest.repo}",
  "baseCommitSha": "${manifest.sourceCommitSha}",
  "baseGameVersion": ${manifest.gameVersion},
  "baseFileHashes": {
${manifest.files
  .slice(0, 4)
  .map((f) => `    "${f.path}": "${f.sha256}"`)
  .join(',\n')}
  },
  "author": "ChatGPT",
  "summary": "Brief description of the proposed canon revision",
  "operations": [
    {
      "opId": "op_001",
      "action": "modify",
      "collection": "cityLocations",
      "recordId": "tank_bunder",
      "targetSourceFile": "src/data/cityTime.ts",
      "reason": "Why this edit improves the scene or clarity",
      "after": {
        "id": "tank_bunder",
        "name": "Room 19 · Orison Quay",
        "shortRole": "Room 19 landing · Door lettering"
      }
    }
  ]
}
\`\`\`

## Pinned Source File Hashes
${hashPreview}

## Task
Review the structured Game Pack against the read-only Story Bible, WORLD_CANON, playable-story-source bundle. Use the source bundle to verify actual node IDs, choices, flags, effects, requirements, and ending routes. Never modify game source directly; propose only canon-field operations supported by the Studio allowlists. Check names and locations against WORLD_CANON. Return your proposed \`ProposedChangeSet\` JSON below (with clear \`reason\` strings per operation).
`;
}

export function buildReviewedChangeReport(
  changeSet: ProposedChangeSet,
  appliedOps: ProposedOperation[]
): string {
  const lines = [
    `# WET-PAINT Reviewed Change Report`,
    ``,
    `- **Repository**: \`${changeSet.baseRepo}\``,
    `- **Base Commit SHA**: \`${changeSet.baseCommitSha}\``,
    `- **Game Version**: \`${changeSet.baseGameVersion}\``,
    `- **Schema Version**: \`${changeSet.schemaVersion}\``,
    `- **Author**: ${changeSet.author}`,
    `- **Summary**: ${changeSet.summary}`,
    `- **Approved Operations**: ${appliedOps.length}`,
    ``,
    `## Destination Mapping`,
    ``,
    `| Op ID | Action | Collection | Record ID | Target Source File | Reason |`,
    `| :--- | :--- | :--- | :--- | :--- | :--- |`,
    ...appliedOps.map(
      (op) =>
        `| \`${op.opId}\` | ${op.action} | \`${op.collection}\` | \`${op.recordId}\` | \`${op.targetSourceFile}\` | ${op.reason.replace(/\|/g, '/')} |`
    ),
    ``,
    `> Note: Wet Paint Studio does not push directly to GitHub \`main\`. Apply reviewed edits manually to the destination files above.`,
  ];
  return lines.join('\n');
}

