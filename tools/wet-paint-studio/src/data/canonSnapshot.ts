import snapshot from '../../public/canon/canon-snapshot.json';
import sourceHashesManifest from '../../public/canon/source-hashes.json';
import { CURRENT_SOURCE } from './currentSource';
import type { GamePackCanon, SourceFileHash } from '../types/studioCanon';

export const PINNED_SOURCE_MANIFEST = sourceHashesManifest;
export const PINNED_SOURCE_FILES: SourceFileHash[] = sourceHashesManifest.files.map((file: any) => ({ ...file }));
export function getPinnedFileHash(filePath: string): string | undefined { return PINNED_SOURCE_FILES.find((file) => file.path === filePath)?.sha256; }
export function createPinnedCanonSnapshot(): GamePackCanon { return structuredClone(snapshot) as GamePackCanon; }
export const CANON_SOURCE_COMMIT = CURRENT_SOURCE.sourceCommitSha;
