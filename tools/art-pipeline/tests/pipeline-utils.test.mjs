import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, symlink, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { assertNoSymlinkPath, assertSafeSvg, isWithin } from '../asset-utils.mjs';

test('path containment rejects sibling traversal and accepts nested files', () => {
  const root = path.resolve('/tmp/art-workbench/source');
  assert.equal(isWithin(root, path.join(root, 'scene.png')), true);
  assert.equal(isWithin(root, path.resolve(root, '../generated/scene.svg')), false);
  assert.equal(isWithin(root, root), false);
});

test('SVG safety accepts a plain VTracer-style SVG', () => {
  assert.doesNotThrow(() => assertSafeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0L10 10"/></svg>'));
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

test('workbench paths reject symlinks below the allowed root', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'wet-paint-art-pipeline-'));
  try {
    const source = path.join(temp, 'source');
    const outside = path.join(temp, 'outside');
    await mkdir(source);
    await mkdir(outside);
    await symlink(outside, path.join(source, 'linked'));
    await assert.rejects(() => assertNoSymlinkPath(source, path.join(source, 'linked', 'scene.png')), /symbolic link/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
