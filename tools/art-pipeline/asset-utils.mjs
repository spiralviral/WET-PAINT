import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export function isWithin(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

export function assertSafeSvg(svg, label = 'SVG') {
  const trimmed = svg.trim();
  if (!/^<svg\b/i.test(trimmed) && !/^<\?xml[\s\S]*?<svg\b/i.test(trimmed)) {
    throw new Error(`${label} does not begin with an SVG root element.`);
  }
  if (!/<\/svg>\s*$/i.test(trimmed)) {
    throw new Error(`${label} is missing its closing SVG element.`);
  }
  if (/<\s*(script|foreignObject)\b|\son[a-z]+\s*=|(?:href|xlink:href)\s*=\s*["']\s*https?:|url\(\s*["']?https?:/i.test(trimmed)) {
    throw new Error(`${label} contains active content or an external reference.`);
  }
  if (!/\bviewBox\s*=\s*["'][^"']+["']/i.test(trimmed)) {
    throw new Error(`${label} has no viewBox; it may not scale correctly.`);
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
