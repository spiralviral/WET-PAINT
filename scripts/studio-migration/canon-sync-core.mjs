export function compareSourceManifests(previousFiles = [], currentFiles = [], snapshotHashes = {}) {
  const previous = new Map(previousFiles.map((file) => [file.path, file]));
  const current = new Map(currentFiles.map((file) => [file.path, file]));
  const addedFiles = [...current.keys()].filter((path) => !previous.has(path)).sort();
  const removedFiles = [...previous.keys()].filter((path) => !current.has(path)).sort();
  const changedFiles = [...current.values()]
    .filter((file) => previous.has(file.path) && previous.get(file.path).sha256 !== file.sha256)
    .map((file) => file.path).sort();
  const missingSnapshots = [...current.keys()].filter((path) => !snapshotHashes[path]).sort();
  const hashMismatches = [...current.values()]
    .filter((file) => snapshotHashes[file.path] && snapshotHashes[file.path] !== file.sha256)
    .map((file) => ({ path: file.path, expected: file.sha256, actual: snapshotHashes[file.path] }))
    .sort((a, b) => a.path.localeCompare(b.path));
  const staleStudioSnapshots = [...new Set([
    ...removedFiles,
    ...hashMismatches.map((item) => item.path),
  ])].sort();
  return { addedFiles, removedFiles, changedFiles, missingSnapshots, hashMismatches, staleStudioSnapshots };
}

export function validateCanonReferences(manifest, validArtIds, assignedArtIds = []) {
  const issues = [];
  if (!manifest || manifest.repository !== 'spiralviral/WET-PAINT') {
    issues.push('Art manifest repository is missing or invalid.');
    return issues;
  }
  if (!Array.isArray(manifest.sceneTargets) || manifest.sceneTargets.length === 0) {
    issues.push('Art manifest must contain at least one scene target.');
    return issues;
  }
  const ids = new Set();
  for (const target of manifest.sceneTargets) {
    if (!target || typeof target.id !== 'string' || !target.id.trim()) {
      issues.push('Scene target has a missing id.');
      continue;
    }
    if (ids.has(target.id)) issues.push('Duplicate scene target id: ' + target.id);
    ids.add(target.id);
    if (typeof target.storyArtId !== 'string' || !validArtIds.has(target.storyArtId)) {
      issues.push('Scene target ' + target.id + ' references an unknown story ArtId: ' + String(target.storyArtId));
    }
    if (!['16:9', '4:3', '1:1', '9:16'].includes(target.aspectRatio)) {
      issues.push('Scene target ' + target.id + ' has an unsupported aspect ratio.');
    }
  }
  for (const artId of assignedArtIds) {
    if (!validArtIds.has(artId)) issues.push('Story graph references an unknown ArtId: ' + artId);
  }
  for (const asset of manifest.assets ?? []) {
    if (asset.sceneTargetId && !ids.has(asset.sceneTargetId)) {
      issues.push('Asset ' + String(asset.id ?? '(no id)') + ' references missing scene target ' + asset.sceneTargetId);
    }
  }
  return issues;
}

export function slugifyAssetName(value) {
  const slug = String(value ?? '').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
  return slug || 'untitled-asset';
}

export function makeCandidateAssetId(kind, name) {
  return 'candidate-' + slugifyAssetName(kind) + '-' + slugifyAssetName(name);
}

export function createAssetPackageMetadata({
  kind, name, fileName, format, width, height, targetSceneId = null,
  sourceCommitSha, sourceManifestSha256, extra = {},
}) {
  if (!/^[a-f0-9]{40}$/.test(sourceCommitSha ?? '')) {
    throw new Error('Asset metadata requires a valid source commit SHA.');
  }
  if (!/^[a-f0-9]{64}$/.test(sourceManifestSha256 ?? '')) {
    throw new Error('Asset metadata requires a valid source-manifest SHA-256.');
  }
  const assetId = makeCandidateAssetId(kind, name);
  return {
    schemaVersion: 'wet-paint.asset-candidate/v1',
    assetId,
    assetStatus: 'candidate',
    kind,
    title: String(name),
    output: { fileName, format, width: width ?? null, height: height ?? null },
    targetSceneId,
    provenance: {
      repository: 'spiralviral/WET-PAINT',
      sourceCommitSha,
      sourceManifestSha256,
      sourceManifestPath: 'public/canon/source-hashes.json',
    },
    ...extra,
  };
}
