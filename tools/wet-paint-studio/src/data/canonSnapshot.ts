import snapshot from '../../public/canon/canon-snapshot.json' with { type: 'json' };
import sourceHashesManifest from '../../public/canon/source-hashes.json' with { type: 'json' };
import { PINNED_COMMIT_SHA, type GamePackCanon, type SourceFileHash } from '../types/studioCanon';

export const PINNED_SOURCE_MANIFEST = sourceHashesManifest;
export const PINNED_SOURCE_FILES: SourceFileHash[] = sourceHashesManifest.files.map((file) => ({
  path: file.path, sha256: file.sha256, byteLength: file.byteLength, domain: file.domain,
}));

export function getPinnedFileHash(filePath: string): string | undefined {
  return PINNED_SOURCE_FILES.find((file) => file.path === filePath)?.sha256;
}

export function createPinnedCanonSnapshot(): GamePackCanon {
  return structuredClone(snapshot) as GamePackCanon;
}

export const CANON_SOURCE_COMMIT = PINNED_COMMIT_SHA;
