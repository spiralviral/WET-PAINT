import React, { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { SceneArtDocument, SceneArtElement } from '../types/sceneArt';
import { updateElement } from '../lib/sceneArtDocument';

interface SceneArtCanvasProps {
  document: SceneArtDocument;
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  onChange: (next: SceneArtDocument) => void;
}
type Gesture = {
  mode: 'move' | 'resize';
  startX: number;
  startY: number;
  ids: string[];
  originals: Array<{ id: string; x: number; y: number; width: number; height: number }>;
};

function ElementShape({ item, onPointerDown }: { item: SceneArtElement; onPointerDown: (event: ReactPointerEvent<SVGElement>, id: string) => void }) {
  const common = {
    opacity: item.opacity,
    fill: item.kind === 'line' ? 'none' : item.fill,
    stroke: item.stroke,
    strokeWidth: item.strokeWidth,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
    transform: 'translate(' + item.x + ' ' + item.y + ') rotate(' + item.rotation + ' ' + item.width / 2 + ' ' + item.height / 2 + ')' +
      ((item.kind === 'path' || item.kind === 'polygon') ? ' scale(' + item.width / (item.baseWidth || item.width) + ' ' + item.height / (item.baseHeight || item.height) + ')' : ''),
    onPointerDown: (event: ReactPointerEvent<SVGElement>) => onPointerDown(event, item.id),
    style: { cursor: item.locked ? 'not-allowed' : 'move' },
  };
  if (item.kind === 'rect') return <rect {...common} width={item.width} height={item.height} />;
  if (item.kind === 'ellipse') return <ellipse {...common} cx={item.width / 2} cy={item.height / 2} rx={item.width / 2} ry={item.height / 2} />;
  if (item.kind === 'line') return <line {...common} x1={0} y1={0} x2={item.width} y2={item.height} />;
  if (item.kind === 'path') return <path {...common} d={item.pathData || ''} />;
  if (item.kind === 'polygon') return <polygon {...common} points={item.points || ''} />;
  return <text {...common} x={0} y={item.fontSize || 32} fontSize={item.fontSize || 32} fontFamily="Georgia,serif" fontWeight={600}>{item.text || item.name}</text>;
}

export const SceneArtCanvas: React.FC<SceneArtCanvasProps> = ({ document: doc, selectedIds, onSelect, onChange }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const layers = new Map(doc.layers.map((layer) => [layer.id, layer]));

  const pointerDown = (event: ReactPointerEvent<SVGElement>, id: string, mode: 'move' | 'resize' = 'move') => {
    event.stopPropagation();
    const item = doc.elements.find((entry) => entry.id === id);
    if (!item || item.locked || layers.get(item.layerId)?.locked) return;
    const nextIds = event.shiftKey
      ? (selectedIds.includes(id) ? selectedIds.filter((selected) => selected !== id) : [...selectedIds, id])
      : (selectedIds.includes(id) ? selectedIds : [id]);
    onSelect(nextIds);
    const moveIds = mode === 'resize' ? [id] : nextIds;
    gesture.current = {
      mode, startX: event.clientX, startY: event.clientY, ids: moveIds,
      originals: doc.elements.filter((entry) => moveIds.includes(entry.id)).map((entry) => ({
        id: entry.id, x: entry.x, y: entry.y, width: entry.width, height: entry.height,
      })),
    };
    svgRef.current?.setPointerCapture(event.pointerId);
  };

  const pointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const active = gesture.current;
    const svg = svgRef.current;
    if (!active || !svg) return;
    const bounds = svg.getBoundingClientRect();
    const dx = (event.clientX - active.startX) * doc.width / bounds.width;
    const dy = (event.clientY - active.startY) * doc.height / bounds.height;
    if (active.mode === 'move') {
      const selected = new Set(active.ids);
      const next = { ...doc, elements: doc.elements.map((item) => {
        const origin = active.originals.find((entry) => entry.id === item.id);
        return selected.has(item.id) && origin ? { ...item, x: origin.x + dx, y: origin.y + dy } : item;
      }) };
      onChange(next);
    } else {
      const origin = active.originals[0];
      if (origin) onChange(updateElement(doc, origin.id, {
        width: Math.max(12, origin.width + dx), height: Math.max(12, origin.height + dy),
      }));
    }
  };

  const pointerUp = () => { gesture.current = null; };

  return (
    <div className="relative flex min-h-[420px] h-full w-full items-center justify-center overflow-auto bg-[#1b2427] p-5">
      <svg ref={svgRef} data-testid="scene-art-canvas" viewBox={'0 0 ' + doc.width + ' ' + doc.height}
        width={doc.width} height={doc.height} preserveAspectRatio="xMidYMid meet"
        className="block max-h-full max-w-full border border-[#7d8988] shadow-2xl touch-none"
        style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%',
          aspectRatio: doc.width + '/' + doc.height, background: doc.background }}
        onPointerDown={() => onSelect([])} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}>
        <defs>
          <pattern id="scene-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#26373a" strokeOpacity=".13" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={doc.width} height={doc.height} fill={doc.background} />
        <rect width={doc.width} height={doc.height} fill="url(#scene-grid)" pointerEvents="none" />
        {doc.layers.map((layer) => layer.visible && (
          <g key={layer.id} opacity={layer.opacity} data-layer={layer.id}>
            {doc.elements.filter((item) => item.layerId === layer.id && item.visible).map((item) => (
              <ElementShape key={item.id} item={item} onPointerDown={pointerDown} />
            ))}
          </g>
        ))}
        {doc.elements.filter((item) => selectedIds.includes(item.id)).map((item) => (
          <g key={'selection-' + item.id} pointerEvents="none">
            <rect x={item.x - 5} y={item.y - 5} width={item.width + 10} height={item.height + 10}
              fill="none" stroke="#cf5142" strokeWidth="3" strokeDasharray="9 6" />
          </g>
        ))}
        {selectedIds.length === 1 && doc.elements.filter((item) => item.id === selectedIds[0]).map((item) => (
          <rect key="resize-handle" data-testid="scene-art-resize" x={item.x + item.width - 12} y={item.y + item.height - 12}
            width="24" height="24" rx="2" fill="#cf5142" stroke="#f4e6d1" strokeWidth="3"
            style={{ cursor: 'nwse-resize' }} onPointerDown={(event) => pointerDown(event, item.id, 'resize')} />
        ))}
      </svg>
      <div className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[.2em] text-[#d8d0bf]/60">
        Vector document · {doc.width} × {doc.height}
      </div>
    </div>
  );
};
