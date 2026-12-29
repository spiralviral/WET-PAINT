import assert from 'node:assert/strict';
import type { SceneArtStorage } from '../src/lib/sceneArtPersistence';
import { addElement, addLayer, addReusableElement, createSceneDocument, createSceneElement, createStarterScene, deleteElements, groupElements, moveElements, orderElement, reorderLayer, scaleElement, ungroupElements, updateElement, updateLayer } from '../src/lib/sceneArtDocument';
import { loadSceneDocument, listSceneDocuments, parseSceneDocument, saveSceneDocument, serializeSceneDocument } from '../src/lib/sceneArtPersistence';
import { computeExportDimensions, createAssetPackageMetadata, safeSceneFilename, sceneDocumentToSvg } from '../src/lib/sceneArtExport';
import type { SceneArtTarget } from '../src/types/sceneArt';

class MemoryStorage implements SceneArtStorage {
  private values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
}

const target: SceneArtTarget = {
  id: 'saltline-underdrains', title: 'Saltline Underdrains', storyArtId: 'saltline_underdrains',
  chapter: 2, status: 'unproduced', aspectRatio: '16:9',
};
const storage = new MemoryStorage();
assert.deepEqual(
  [createSceneDocument({ ...target, aspectRatio: '4:3' }).width, createSceneDocument({ ...target, aspectRatio: '4:3' }).height],
  [1200, 900],
);
assert.deepEqual(
  [createSceneDocument({ ...target, aspectRatio: '1:1' }).width, createSceneDocument({ ...target, aspectRatio: '1:1' }).height],
  [1200, 1200],
);
assert.deepEqual(
  [createSceneDocument({ ...target, aspectRatio: '9:16' }).width, createSceneDocument({ ...target, aspectRatio: '9:16' }).height],
  [900, 1600],
);
let document = createStarterScene(target, '2026-12-29T00:00:00.000Z');
const originalLayerOrder = document.layers.map((layer) => layer.id);
document = addLayer(document, 'Water reflections');
const newLayer = document.layers[document.layers.length - 1];
document = updateLayer(document, newLayer.id, { name: 'Rain reflections', opacity: 0.65 });
assert.equal(document.layers.find((layer) => layer.id === newLayer.id)?.name, 'Rain reflections');
assert.equal(document.layers.find((layer) => layer.id === newLayer.id)?.opacity, 0.65);
document = reorderLayer(document, newLayer.id, 'back');
assert.equal(document.layers[0].id, newLayer.id);
document = reorderLayer(document, newLayer.id, 'front');
assert.equal(document.layers[document.layers.length - 1].id, newLayer.id);
assert.equal(originalLayerOrder.length, 4);

const reusableBefore = document.elements.length;
document = addReusableElement(document, 'warehouse');
const reusableWarehouse = document.elements.slice(reusableBefore);
assert.equal(reusableWarehouse.length, 2, 'warehouse asset should add two editable vectors');
assert.ok(reusableWarehouse[0].groupId);
assert.equal(reusableWarehouse[0].groupId, reusableWarehouse[1].groupId, 'reusable parts should stay grouped');
const baselineCount = document.elements.length;
assert.ok(baselineCount >= 15, 'starter illustration should contain a composed multi-object scene');

const rectangle = createSceneElement('rect', document.layers[1].id, 'test-rectangle');
document = addElement(document, rectangle);
assert.equal(document.elements.length, baselineCount + 1);

document = moveElements(document, [rectangle.id], 24, -12);
assert.equal(document.elements.find((item) => item.id === rectangle.id)?.x, rectangle.x + 24);
document = scaleElement(document, rectangle.id, 1.5, 2);
assert.equal(document.elements.find((item) => item.id === rectangle.id)?.width, rectangle.width * 1.5);
document = updateElement(document, rectangle.id, { fill: '#12ab34', name: 'Edited facade' });
assert.equal(document.elements.find((item) => item.id === rectangle.id)?.fill, '#12ab34');

const first = document.elements[0].id;
document = orderElement(document, rectangle.id, 'front');
assert.equal(document.elements[document.elements.length - 1].id, rectangle.id);

const pathElement = createSceneElement('path', document.layers[1].id, 'test-path');
document = addElement(document, pathElement);
document = scaleElement(document, pathElement.id, 2, 3);
const scaledPath = document.elements.find((item) => item.id === pathElement.id);
assert.equal(scaledPath?.width, 360);
assert.equal(scaledPath?.height, 360);
assert.equal(scaledPath?.baseWidth, 180);
assert.equal(scaledPath?.baseHeight, 120);

const second = document.elements[1].id;
document = groupElements(document, [first, second, rectangle.id], 'group-test');
assert.equal(document.elements.filter((item) => item.groupId === 'group-test').length, 3);
document = ungroupElements(document, [rectangle.id]);
assert.equal(document.elements.find((item) => item.id === rectangle.id)?.groupId, undefined);

saveSceneDocument(document, storage);
assert.deepEqual(listSceneDocuments(storage), [document.id]);
const reopened = loadSceneDocument(document.id, storage);
assert.ok(reopened);
assert.equal(reopened.elements.length, document.elements.length);
assert.equal(reopened.elements.find((item) => item.id === rectangle.id)?.name, 'Edited facade');
assert.equal(reopened.layers.length, document.layers.length);
assert.equal(reopened.background, document.background, 'document background must survive reopen');
assert.equal(reopened.elements.find((item) => item.id === first)?.groupId, 'group-test');

const sourceText = serializeSceneDocument(document);
const imported = parseSceneDocument(sourceText);
assert.equal(imported.elements.length, document.elements.length);
assert.equal(imported.targetSceneId, target.id);
assert.deepEqual(computeExportDimensions(document, 2), { width: 3200, height: 1800 });
const svg = sceneDocumentToSvg(document);
assert.ok(svg.includes('width="1600" height="900" viewBox="0 0 1600 900"'));
assert.ok(svg.includes('data-element-id="' + rectangle.id + '"'));
assert.ok(svg.includes('data-layer-name="Architecture"'));
assert.ok(svg.includes('data-element-id="test-path"'));
assert.ok(svg.includes('scale(2 3)'));

const safeName = safeSceneFilename('Saltline / Underdrains: Rain & Rust', target.id, 'svg');
assert.equal(safeName, 'saltline-underdrains-rain-rust-saltline-underdrains.svg');
const metadata = createAssetPackageMetadata(document, target, '2026-12-29T01:00:00.000Z');
assert.equal(metadata.targetSceneId, target.id);
assert.equal(metadata.storyArtId, target.storyArtId);
assert.equal(metadata.provenance.sourceRepository, 'spiralviral/WET-PAINT');
assert.equal(metadata.provenance.sourceManifestPath, 'public/assets/art/manifest.json');
assert.equal(metadata.provenance.sourceManifestCommit, 'unknown');
assert.equal(metadata.provenance.editorVersion, 'scene-art-studio/1.0.0');
assert.equal(metadata.dimensions.width, 1600);
assert.ok(metadata.files.editableSource.endsWith('.sceneart.json'));
assert.ok(metadata.files.svg.endsWith('.svg'));
assert.ok(metadata.files.png.endsWith('.png'));

document = deleteElements(document, [rectangle.id]);
assert.equal(document.elements.some((item) => item.id === rectangle.id), false);
console.log('Scene Art verification passed: persistence, reopen, vector edits, move/scale/order/group/delete, export dimensions, SVG structure, filenames and provenance metadata.');
