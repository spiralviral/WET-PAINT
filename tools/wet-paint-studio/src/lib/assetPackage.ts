import { CURRENT_SOURCE } from '../data/currentSource';

export function slugifyAssetName(value: string): string {
  return String(value ?? '').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'untitled-asset';
}
export function makeCandidateAssetId(kind: string, name: string): string {
  return 'candidate-' + slugifyAssetName(kind) + '-' + slugifyAssetName(name);
}
export function createAssetPackageMetadata(input: {
  kind: string; name: string; fileName: string; format: string;
  width?: number | null; height?: number | null; targetSceneId?: string | null; storyArtId?: string | null;
  sourceCommitSha: string; sourceManifestSha256: string; extra?: Record<string, unknown>;
}) {
  if (!/^[a-f0-9]{40}$/.test(input.sourceCommitSha)) throw new Error('Invalid source commit provenance.');
  if (!/^[a-f0-9]{64}$/.test(input.sourceManifestSha256)) throw new Error('Invalid source manifest provenance.');
  return {
    schemaVersion: 'wet-paint.asset-candidate/v1',
    assetId: makeCandidateAssetId(input.kind, input.name),
    assetStatus: 'candidate' as const,
    kind: input.kind, title: input.name,
    output: { fileName: input.fileName, format: input.format, width: input.width ?? null, height: input.height ?? null },
    targetSceneId: input.targetSceneId ?? null,
    storyArtId: input.storyArtId ?? null,
    provenance: { repository: CURRENT_SOURCE.repo, sourceCommitSha: input.sourceCommitSha,
      sourceManifestSha256: input.sourceManifestSha256, sourceManifestPath: CURRENT_SOURCE.sourceManifestPath },
    ...(input.extra ?? {}),
  };
}
export function createStudioAssetPackage(input: {
  kind: string; name: string; fileName: string; format: string;
  width?: number | null; height?: number | null; targetSceneId?: string | null; storyArtId?: string | null;
  extra?: Record<string, unknown>;
}) {
  return createAssetPackageMetadata({ ...input,
    sourceCommitSha: CURRENT_SOURCE.sourceCommitSha,
    sourceManifestSha256: CURRENT_SOURCE.sourceManifestSha256,
  });
}
