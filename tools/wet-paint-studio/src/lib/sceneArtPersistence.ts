import type { SceneArtDocument } from '../types/sceneArt';
import { normalizeSceneDocument } from './sceneArtDocument';

export interface SceneArtStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
const INDEX_KEY = 'wetpaint.scene-art.index.v1';
const docKey = (id: string) => 'wetpaint.scene-art.document.v1.' + id;

export function saveSceneDocument(document: SceneArtDocument, storage: SceneArtStorage = window.localStorage): void {
  const safe = normalizeSceneDocument(document);
  storage.setItem(docKey(safe.id), JSON.stringify(safe));
  const ids = listSceneDocuments(storage);
  if (!ids.includes(safe.id)) storage.setItem(INDEX_KEY, JSON.stringify([safe.id, ...ids]));
}

export function loadSceneDocument(id: string, storage: SceneArtStorage = window.localStorage): SceneArtDocument | null {
  const raw = storage.getItem(docKey(id));
  if (!raw) return null;
  return normalizeSceneDocument(JSON.parse(raw));
}

export function listSceneDocuments(storage: SceneArtStorage = window.localStorage): string[] {
  try {
    const value = JSON.parse(storage.getItem(INDEX_KEY) || '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch { return []; }
}

export function serializeSceneDocument(document: SceneArtDocument): string {
  return JSON.stringify(normalizeSceneDocument(document), null, 2);
}

export function parseSceneDocument(source: string): SceneArtDocument {
  return normalizeSceneDocument(JSON.parse(source));
}
