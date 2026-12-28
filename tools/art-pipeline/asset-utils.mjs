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
