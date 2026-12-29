import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, symlink, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { assertNoSymlinkPath, assertSafeSvg, ensureSvgViewBox, isWithin, validateSceneTargetIds } from '../asset-utils.mjs';

test('path containment rejects sibling traversal and accepts nested files', () => {
  const root = path.resolve('/tmp/art-workbench/source');
  assert.equal(isWithin(root, path.join(root, 'scene.png')), true);
  assert.equal(isWithin(root, path.resolve(root, '../generated/scene.svg')), false);
  assert.equal(isWithin(root, root), false);
});

test('missing viewBox is derived from intrinsic pixel dimensions', () => {
  const source = '<svg width="1344px" height="756px" xmlns="http://www.w3.org/2000/svg"><path d="M0 0L1 1"/></svg>';
  const actual = ensureSvgViewBox(source);
  assert.match(actual, /viewBox="0 0 1344 756"/);
  assert.doesNotThrow(() => assertSafeSvg(actual));
});

test('non-numeric intrinsic dimensions are rejected when no viewBox exists', () => {
  assert.throws(() => ensureSvgViewBox('<svg width="100%" height="100%"></svg>'), /numeric width/);
});

test('SVG safety rejects active content and external references', () => {
  for (const svg of [
    '<svg viewBox="0 0 1 1"><script>alert(1)</script></svg>',
    '<svg viewBox="0 0 1 1"><foreignObject/></svg>',
    '<svg viewBox="0 0 1 1"><image href="https://example.invalid/a.png"/></svg>',
    '<!DOCTYPE svg><svg viewBox="0 0 1 1"></svg>',
    '<svg viewBox="0 0 1 1"><path style="fill:url(http://example.invalid/a)"/></svg>',
  ]) assert.throws(() => assertSafeSvg(svg));
});

test('workbench path root and components reject symlinks', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'wet-paint-art-pipeline-'));
  try {
    const source = path.join(temp, 'source');
    const outside = path.join(temp, 'outside');
    await mkdir(source);
    await mkdir(outside);
    await symlink(outside, path.join(source, 'linked'));
    await assert.rejects(() => assertNoSymlinkPath(source, path.join(source, 'linked', 'scene.png')), /symbolic link/);
    const rootLink = path.join(temp, 'root-link');
    await symlink(source, rootLink);
    await assert.rejects(() => assertNoSymlinkPath(rootLink, path.join(rootLink, 'scene.png')), /symbolic link/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});


test('scene target IDs map uniquely to declared game ArtIds', () => {
  const manifest = { sceneTargets: [
    { id: 'saltline-underdrains', storyArtId: 'saltline_underdrains', chapter: 2 },
    { id: 'nacre-clinic', storyArtId: 'nacre_clinic', chapter: 3 },
  ] };
  const source = "export type ArtId = | 'title' | 'saltline_underdrains' | 'nacre_clinic';";
  assert.deepEqual(validateSceneTargetIds(manifest, source), { gameArtIdCount: 3, sceneTargetCount: 2 });
});

test('scene target validation rejects duplicate IDs and duplicate Story ArtIds', () => {
  const source = "export type ArtId = | 'saltline_underdrains';";
  assert.throws(() => validateSceneTargetIds({ sceneTargets: [
    { id: 'same', storyArtId: 'saltline_underdrains', chapter: 2 },
    { id: 'same', storyArtId: 'saltline_underdrains', chapter: 2 },
  ] }, source), /duplicate scene target ID/);
  assert.throws(() => validateSceneTargetIds({ sceneTargets: [
    { id: 'saltline-underdrains', storyArtId: 'saltline_underdrains', chapter: 2 },
    { id: 'other-scene', storyArtId: 'saltline_underdrains', chapter: 3 },
  ] }, source), /duplicate Story ArtId mapping/);
});

test('scene target validation rejects unknown game ArtIds and invalid chapters', () => {
  const source = "export type ArtId = | 'title';";
  assert.throws(() => validateSceneTargetIds({ sceneTargets: [
    { id: 'saltline-underdrains', storyArtId: 'saltline_underdrains', chapter: 2 },
  ] }, source), /unknown game ArtId/);
  assert.throws(() => validateSceneTargetIds({ sceneTargets: [
    { id: 'saltline-underdrains', storyArtId: 'saltline_underdrains', chapter: 6 },
  ] }, "export type ArtId = | 'saltline_underdrains';"), /invalid chapter/);
});
