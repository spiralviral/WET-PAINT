import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export function isWithin(parent, candidate) {
  const relative = path.relative(path.resolve(parent), path.resolve(candidate));
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

export async function assertNoSymlinkPath(parent, candidate, label = 'Path') {
  const root = path.resolve(parent);
  const target = path.resolve(candidate);
  const relative = path.relative(root, target);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(label + ' must be a child of ' + root + '.');
  }
  const rootStat = await lstat(root);
  if (rootStat.isSymbolicLink()) throw new Error(label + ' root is a symbolic link: ' + root);
  let current = root;
  for (const segment of relative.split(path.sep)) {
    current = path.join(current, segment);
    try {
      const entry = await lstat(current);
      if (entry.isSymbolicLink()) throw new Error(label + ' contains a symbolic link: ' + current);
    } catch (error) {
      if (error?.code === 'ENOENT') break;
      throw error;
    }
  }
}

/**
 * VTracer 1.1.0 may return intrinsic width/height without a viewBox.
 * Normalize that valid root into a scalable SVG using those dimensions.
 */
export function ensureSvgViewBox(svg, label = 'SVG') {
  const root = svg.match(/<svg\b[^>]*>/i);
  if (!root) throw new Error(label + ' has no SVG root element.');
  if (/\bviewBox\s*=/i.test(root[0])) return svg;

  function dimension(name) {
    const pattern = name === 'width' ? /\bwidth\s*=\s*["']([^"']+)["']/i : /\bheight\s*=\s*["']([^"']+)["']/i;
    const match = root[0].match(pattern);
    if (!match) throw new Error(label + ' has no numeric ' + name + ' attribute; cannot create a safe viewBox.');
    const value = match[1].trim();
    if (!/^\d+(?:\.\d+)?(?:px)?$/i.test(value)) {
      throw new Error(label + ' has non-numeric ' + name + ' "' + value + '"; cannot create a safe viewBox.');
    }
    const number = Number.parseFloat(value);
    if (!Number.isFinite(number) || number <= 0) throw new Error(label + ' has invalid ' + name + ' dimension.');
    return number;
  }

  const width = dimension('width');
  const height = dimension('height');
  const normalizedRoot = root[0].replace(/>$/, ' viewBox="0 0 ' + width + ' ' + height + '">');
  return svg.replace(root[0], normalizedRoot);
}

export function assertSafeSvg(svg, label = 'SVG') {
  const trimmed = svg.trim();
  if (!/^<svg\b/i.test(trimmed) && !/^<\?xml[\s\S]*?<svg\b/i.test(trimmed)) {
    throw new Error(label + ' does not begin with an SVG root element.');
  }
  if (!/<\/svg>\s*$/i.test(trimmed)) throw new Error(label + ' is missing its closing SVG element.');
  if (/<!DOCTYPE|<!ENTITY|<\s*(script|foreignObject|iframe|object|embed)\b|\son[a-z]+\s*=|\b(?:href|xlink:href)\s*=|url\s*\(/i.test(trimmed)) {
    throw new Error(label + ' contains active content, external references or embedded resources.');
  }
  if (!/\bviewBox\s*=\s*["'][^"']+["']/i.test(trimmed)) {
    throw new Error(label + ' has no viewBox; it may not scale correctly.');
  }
}

export async function readJson(filePath, fallback = null) {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch (error) {
    if (error?.code === 'ENOENT' && fallback !== null) return fallback;
    throw error;
  }
}


/** Validate the stable IDs shared by game StoryNode data and scene-art targets. */
export function validateSceneTargetIds(manifest, gameTypesSource) {
  if (!Array.isArray(manifest?.sceneTargets)) {
    throw new Error('Art manifest must contain a sceneTargets array.');
  }
  const declaration = gameTypesSource.match(/export\s+type\s+ArtId\s*=([\s\S]*?);/);
  if (!declaration) throw new Error('Game types do not declare the ArtId union.');
  const artIds = new Set([...declaration[1].matchAll(/'([^']+)'/g)].map((match) => match[1]));
  if (!artIds.size) throw new Error('Game ArtId union is empty or unreadable.');

  const sceneIds = new Set();
  const storyArtIds = new Set();
  for (const target of manifest.sceneTargets) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(target?.id ?? '') || sceneIds.has(target.id)) {
      throw new Error('Missing, invalid or duplicate scene target ID: ' + (target?.id ?? '(empty)'));
    }
    if (!/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(target?.storyArtId ?? '') || storyArtIds.has(target.storyArtId)) {
      throw new Error('Missing, invalid or duplicate Story ArtId mapping for scene "' + target.id + '": ' + (target?.storyArtId ?? '(empty)'));
    }
    if (!artIds.has(target.storyArtId)) {
      throw new Error('Scene target "' + target.id + '" references unknown game ArtId "' + target.storyArtId + '".');
    }
    if (!Number.isInteger(target.chapter) || target.chapter < 1 || target.chapter > 5) {
      throw new Error('Scene target "' + target.id + '" has an invalid chapter number.');
    }
    sceneIds.add(target.id);
    storyArtIds.add(target.storyArtId);
  }
  return { gameArtIdCount: artIds.size, sceneTargetCount: sceneIds.size };
}
