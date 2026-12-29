import type { CanonManifest, GamePackCanon, SourceFileHash } from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_DATE, PINNED_COMMIT_MESSAGE, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME, PINNED_SOURCE_BRANCH } from '../types/studioCanon';

export function buildManifest(
  canon: GamePackCanon,
  sourceFiles: SourceFileHash[],
  baseCommitSha: string = PINNED_COMMIT_SHA,
  gameVersion: number = PINNED_GAME_VERSION
): CanonManifest {
  return {
    schemaVersion: GAME_PACK_SCHEMA_VERSION,
    repo: PINNED_REPO_NAME,
    sourceBranch: PINNED_SOURCE_BRANCH,
    sourceCommitSha: baseCommitSha,
    sourceCommitDate: PINNED_COMMIT_DATE,
    sourceCommitMessage: PINNED_COMMIT_MESSAGE,
    gameVersion,
    exportedAt: new Date().toISOString(),
    files: sourceFiles,
    counts: {
      traits: canon.traits.length,
      skills: canon.skills.length,
      startingComposure: Number(canon.rules.startingComposure ?? 10),
      maxPockets: Number(canon.rules.maxPockets ?? 10),
      scars: canon.scars.length,
      startingTrust: Number(canon.rules.startingTrust ?? 4),
      startingWitnesses: Number(canon.rules.startingWitnesses ?? 29),
      chapters: canon.chapters.length,
      cityLocations: canon.cityLocations.length,
      relics: canon.relics.length,
      canvases: canon.canvases.length,
      rumours: canon.rumours.length,
      thirtiethClues: canon.thirtiethClues.length,
      companions: canon.companions.length,
      encounterModes: canon.encounters.length,
      endings: canon.endings.length,
      replayModes: canon.replayModes.length,
    },
  };
}

