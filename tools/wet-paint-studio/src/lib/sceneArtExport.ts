import type { SceneArtDocument, SceneArtElement, SceneArtPackageMetadata, SceneArtTarget } from '../types/sceneArt';

export function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function computeExportDimensions(doc: SceneArtDocument, scale = 1): { width: number; height: number } {
  const factor = Math.max(0.1, Math.min(8, Number.isFinite(scale) ? scale : 1));
  return { width: Math.round(doc.width * factor), height: Math.round(doc.height * factor) };
}

function renderElement(item: SceneArtElement): string {
  const common = ' data-element-id="' + escapeXml(item.id) + '" data-group-id="' + escapeXml(item.groupId || '') +
    '" opacity="' + item.opacity + '" transform="translate(' + item.x + ' ' + item.y + ') rotate(' +
    item.rotation + ' ' + item.width / 2 + ' ' + item.height / 2 + ')' +
    ((item.kind === 'path' || item.kind === 'polygon') ? ' scale(' + item.width / (item.baseWidth || item.width) + ' ' + item.height / (item.baseHeight || item.height) + ')' : '') + '"';
  const style = ' fill="' + escapeXml(item.fill) + '" stroke="' + escapeXml(item.stroke) +
    '" stroke-width="' + item.strokeWidth + '" stroke-linejoin="round" stroke-linecap="round"';
  if (item.kind === 'rect') return '<rect' + common + ' width="' + item.width + '" height="' + item.height + '"' + style + '/>';
  if (item.kind === 'ellipse') return '<ellipse' + common + ' cx="' + item.width / 2 + '" cy="' + item.height / 2 +
    '" rx="' + item.width / 2 + '" ry="' + item.height / 2 + '"' + style + '/>';
  if (item.kind === 'line') return '<line' + common + ' x1="0" y1="0" x2="' + item.width + '" y2="' + item.height +
    '" fill="none" stroke="' + escapeXml(item.stroke) + '" stroke-width="' + item.strokeWidth + '"/>';
  if (item.kind === 'path') return '<path' + common + ' d="' + escapeXml(item.pathData || '') + '"' + style + '/>';
  if (item.kind === 'polygon') return '<polygon' + common + ' points="' + escapeXml(item.points || '') + '"' + style + '/>';
  return '<text' + common + ' x="0" y="' + (item.fontSize || 32) + '" font-size="' + (item.fontSize || 32) +
    '" font-family="Georgia,serif" font-weight="600" fill="' + escapeXml(item.fill) + '">' +
    escapeXml(item.text || item.name) + '</text>';
}

export function sceneDocumentToSvg(doc: SceneArtDocument): string {
  const layers = doc.layers.map((layer) => {
    const items = doc.elements.filter((item) => item.layerId === layer.id && item.visible);
    if (!layer.visible) return '';
    return '<g id="' + escapeXml(layer.id) + '" data-layer-name="' + escapeXml(layer.name) +
      '" opacity="' + layer.opacity + '">' + items.map(renderElement).join('') + '</g>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
    doc.width + '" height="' + doc.height + '" viewBox="0 0 ' + doc.width + ' ' + doc.height +
    '" role="img" aria-label="' + escapeXml(doc.title) + '">' +
    '<title>' + escapeXml(doc.title) + '</title><rect width="100%" height="100%" fill="' +
    escapeXml(doc.background) + '"/>' + layers + '</svg>';
}

export function safeSceneFilename(title: string, targetId: string, extension: string): string {
  const slug = (title + '-' + targetId).normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72) || 'wet-paint-scene';
  const ext = extension.split('.').map((part) => part.replace(/[^a-z0-9]/gi, '').toLowerCase()).filter(Boolean).join('.');
  return ext ? slug + '.' + ext : slug;
}

export function createAssetPackageMetadata(
  doc: SceneArtDocument, target: SceneArtTarget, exportedAt = new Date().toISOString(),
): SceneArtPackageMetadata {
  const dimensions = computeExportDimensions(doc);
  const base = safeSceneFilename(doc.title, target.id, '');
  return {
    schemaVersion: '1.0.0',
    packageType: 'wet-paint-scene-art',
    sourceDocument: safeSceneFilename(doc.title, target.id, 'sceneart.json'),
    targetSceneId: target.id,
    storyArtId: target.storyArtId,
    title: doc.title,
    exportedAt,
    dimensions,
    files: {
      editableSource: base + '.sceneart.json',
      svg: base + '.svg',
      png: base + '.png',
    },
    provenance: { ...doc.provenance },
  };
}

export async function sceneSvgToPng(svg: string, width: number, height: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image();
    image.src = url;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Could not rasterize the SVG scene.'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('PNG encoding failed.'));
    }, 'image/png'));
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
