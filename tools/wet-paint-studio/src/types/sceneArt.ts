export type SceneArtShape = 'rect' | 'ellipse' | 'path' | 'polygon' | 'line' | 'text';

export interface SceneArtElement {
  id: string;
  layerId: string;
  groupId?: string;
  name: string;
  kind: SceneArtShape;
  x: number;
  y: number;
  width: number;
  height: number;
  baseWidth?: number;
  baseHeight?: number;
  rotation: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  pathData?: string;
  points?: string;
  text?: string;
  fontSize?: number;
}

export interface SceneArtLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
}

export interface SceneArtTarget {
  id: string;
  title: string;
  storyArtId: string;
  chapter: number;
  status: string;
  aspectRatio: string;
  description?: string;
}

export interface SceneArtManifest {
  schemaVersion: string;
  repository: string;
  assets: Array<Record<string, unknown>>;
  sceneTargets: SceneArtTarget[];
}

export interface SceneArtProvenance {
  sourceRepository: string;
  sourceManifestPath: string;
  sourceManifestCommit: string;
  createdBy: string;
  editorVersion: string;
}

export interface SceneArtDocument {
  schemaVersion: 1;
  id: string;
  title: string;
  targetSceneId: string;
  width: number;
  height: number;
  background: string;
  palette: string[];
  layers: SceneArtLayer[];
  elements: SceneArtElement[];
  createdAt: string;
  updatedAt: string;
  provenance: SceneArtProvenance;
}

export interface SceneArtPackageMetadata {
  schemaVersion: '1.0.0';
  packageType: 'wet-paint-scene-art';
  sourceDocument: string;
  targetSceneId: string;
  storyArtId: string;
  title: string;
  exportedAt: string;
  dimensions: { width: number; height: number };
  files: { editableSource: string; svg: string; png: string };
  provenance: SceneArtProvenance;
}
