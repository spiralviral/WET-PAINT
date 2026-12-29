import type { MapDocument } from '../types/wetpaint';
import { CELL_PX, TERRAIN_SWATCHES } from './mapStudioConstants';

export interface MapPreviewRect { x0: number; y0: number; x1: number; y1: number }

export function drawMapCanvas(canvasElement: HTMLCanvasElement | null, paperImage: HTMLImageElement | null, doc: MapDocument, previewRect?: MapPreviewRect | null): void {

      const canvas = canvasElement;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = doc.cols * CELL_PX;
      const H = doc.rows * CELL_PX;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      const isBP = doc.mode === 'blueprint';

      // Base background
      ctx.fillStyle = isBP ? '#edf0f4' : '#8cb3d1';
      ctx.fillRect(0, 0, W, H);

      // Subtle paper grain in painterly mode
      if (!isBP && paperImage) {
        const pat = ctx.createPattern(paperImage, 'repeat');
        if (pat) {
          ctx.save();
          ctx.globalAlpha = 0.25;
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }

      // Crosshatch background in blueprint mode
      if (isBP && doc.layers.hatch) {
        ctx.save();
        ctx.strokeStyle = 'rgba(17, 20, 24, 0.08)';
        ctx.lineWidth = 1;
        for (let i = -H; i < W + H; i += 10) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + H, H);
          ctx.stroke();
        }
        ctx.restore();
      }

      const swatchMap = new Map(TERRAIN_SWATCHES.map((s) => [s.kind, s]));

      // Terrain cells
      for (let y = 0; y < doc.rows; y++) {
        for (let x = 0; x < doc.cols; x++) {
          const cell = doc.cells[y * doc.cols + x];
          if (cell === 'void') continue;
          const sw = swatchMap.get(cell);
          if (!sw) continue;
          const isWash = cell.startsWith('wash_');
          if (isWash && !doc.layers.wash) {
            ctx.fillStyle = isBP ? '#ffffff' : '#efe9dc';
          } else {
            ctx.fillStyle = isBP ? sw.bp : sw.paint;
          }
          ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, CELL_PX);

          // Painterly wet-edge texture dab
          if (!isBP) {
            if (cell === 'water') {
              ctx.fillStyle = 'rgba(255,255,255,0.18)';
              if ((x + y * 3) % 4 === 0) {
                ctx.fillRect(x * CELL_PX + 6, y * CELL_PX + 14, 16, 2);
              }
            } else if (cell === 'grass' || cell === 'wash_green') {
              ctx.fillStyle = 'rgba(31,110,82,0.08)';
              ctx.beginPath();
              ctx.arc(x * CELL_PX + ((x * 13) % 24) + 6, y * CELL_PX + ((y * 17) % 22) + 6, 8, 0, Math.PI * 2);
              ctx.fill();
            } else if (isWash) {
              ctx.fillStyle = 'rgba(255,255,255,0.15)';
              ctx.beginPath();
              ctx.arc(x * CELL_PX + 18, y * CELL_PX + 18, 13, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Drop shadow / coastline / crisp blueprint walls between filled and void
      for (let y = 0; y < doc.rows; y++) {
        for (let x = 0; x < doc.cols; x++) {
          const cell = doc.cells[y * doc.cols + x];
          const isSolid = cell !== 'void' && (isBP || cell !== 'water');
          if (!isSolid) continue;
          const px = x * CELL_PX;
          const py = y * CELL_PX;

          const neighborVoid = (nx: number, ny: number) => {
            if (nx < 0 || ny < 0 || nx >= doc.cols || ny >= doc.rows) return true;
            const nc = doc.cells[ny * doc.cols + nx];
            return isBP ? nc === 'void' : nc === 'void' || nc === 'water';
          };

          const top = neighborVoid(x, y - 1);
          const bottom = neighborVoid(x, y + 1);
          const left = neighborVoid(x - 1, y);
          const right = neighborVoid(x + 1, y);

          if (isBP) {
            ctx.strokeStyle = '#111418';
            ctx.lineWidth = 3;
            ctx.lineCap = 'square';
            if (top) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + CELL_PX, py);
              ctx.stroke();
            }
            if (bottom) {
              ctx.beginPath();
              ctx.moveTo(px, py + CELL_PX);
              ctx.lineTo(px + CELL_PX, py + CELL_PX);
              ctx.stroke();
            }
            if (left) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px, py + CELL_PX);
              ctx.stroke();
            }
            if (right) {
              ctx.beginPath();
              ctx.moveTo(px + CELL_PX, py);
              ctx.lineTo(px + CELL_PX, py + CELL_PX);
              ctx.stroke();
            }
          } else {
            // Soft coastal ink line
            ctx.strokeStyle = 'rgba(42, 62, 79, 0.55)';
            ctx.lineWidth = 2.2;
            if (top) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + CELL_PX, py);
              ctx.stroke();
            }
            if (bottom) {
              ctx.beginPath();
              ctx.moveTo(px, py + CELL_PX);
              ctx.lineTo(px + CELL_PX, py + CELL_PX);
              ctx.stroke();
            }
            if (left) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px, py + CELL_PX);
              ctx.stroke();
            }
            if (right) {
              ctx.beginPath();
              ctx.moveTo(px + CELL_PX, py);
              ctx.lineTo(px + CELL_PX, py + CELL_PX);
              ctx.stroke();
            }
          }
        }
      }

      // Grid layer
      if (doc.layers.grid) {
        ctx.save();
        ctx.strokeStyle = isBP ? 'rgba(29, 78, 216, 0.14)' : 'rgba(17, 20, 24, 0.11)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= doc.cols; x++) {
          ctx.beginPath();
          ctx.moveTo(x * CELL_PX + 0.5, 0);
          ctx.lineTo(x * CELL_PX + 0.5, H);
          ctx.stroke();
        }
        for (let y = 0; y <= doc.rows; y++) {
          ctx.beginPath();
          ctx.moveTo(0, y * CELL_PX + 0.5);
          ctx.lineTo(W, y * CELL_PX + 0.5);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Stamps layer
      if (doc.layers.stamps) {
        for (const st of doc.stamps) {
          const cx = st.x * CELL_PX + CELL_PX / 2;
          const cy = st.y * CELL_PX + CELL_PX / 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.strokeStyle = '#111418';
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = 1.8;

          if (st.kind === 'pillar') {
            ctx.fillStyle = isBP ? '#111418' : '#7b8088';
            ctx.beginPath();
            ctx.arc(0, 0, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (st.kind === 'door') {
            ctx.fillStyle = '#c28218';
            ctx.fillRect(-13, -4, 26, 8);
            ctx.strokeRect(-13, -4, 26, 8);
          } else if (st.kind === 'stairs') {
            ctx.fillStyle = '#e5e7eb';
            ctx.fillRect(-14, -12, 28, 24);
            ctx.strokeRect(-14, -12, 28, 24);
            for (let i = -8; i <= 8; i += 5) {
              ctx.beginPath();
              ctx.moveTo(-14, i);
              ctx.lineTo(14, i);
              ctx.stroke();
            }
          } else if (st.kind === 'chest') {
            ctx.fillStyle = '#925d2c';
            ctx.fillRect(-10, -7, 20, 14);
            ctx.strokeRect(-10, -7, 20, 14);
            ctx.fillStyle = '#e5c47f';
            ctx.fillRect(-2, -2, 4, 4);
          } else if (st.kind === 'altar') {
            ctx.fillStyle = '#dce1e8';
            ctx.fillRect(-12, -8, 24, 16);
            ctx.strokeRect(-12, -8, 24, 16);
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.stroke();
          } else if (st.kind === 'well') {
            ctx.fillStyle = '#1D4ED8';
            ctx.beginPath();
            ctx.arc(0, 0, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#93c5fd';
            ctx.beginPath();
            ctx.arc(-2, -2, 5, 0, Math.PI * 2);
            ctx.fill();
          } else if (st.kind === 'tree') {
            ctx.fillStyle = isBP ? '#d1fae5' : '#437a57';
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(-4, -3, 5, 0, Math.PI * 2);
            ctx.fillStyle = isBP ? '#a7f3d0' : '#5e9970';
            ctx.fill();
          } else if (st.kind === 'ruin') {
            ctx.fillStyle = '#d4d7dc';
            ctx.fillRect(-11, -11, 9, 9);
            ctx.strokeRect(-11, -11, 9, 9);
            ctx.fillRect(2, 1, 10, 9);
            ctx.strokeRect(2, 1, 10, 9);
          }
          ctx.restore();
        }
      }

      // Tokens layer
      if (doc.layers.tokens) {
        for (const tk of doc.tokens) {
          const cx = tk.x * CELL_PX + CELL_PX / 2;
          const cy = tk.y * CELL_PX + CELL_PX / 2;
          ctx.save();
          ctx.fillStyle = tk.color;
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tk.label.slice(0, 2), cx, cy + 0.5);
          ctx.restore();
        }
      }

      // Labels layer
      if (doc.layers.labels) {
        for (const lb of doc.labels) {
          ctx.save();
          const px = lb.x * CELL_PX;
          const py = lb.y * CELL_PX;
          const fs = lb.size === 'lg' ? 18 : lb.size === 'md' ? 14 : 11;
          ctx.font = `600 ${fs}px "Fraunces", Georgia, serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = isBP ? 'rgba(255,255,255,0.9)' : 'rgba(246,247,248,0.85)';
          ctx.strokeText(lb.text, px, py);
          ctx.fillStyle = '#111418';
          ctx.fillText(lb.text, px, py);
          ctx.restore();
        }
      }

      // Painterly Compass Rose in bottom-right
      ctx.save();
      ctx.translate(W - 44, H - 44);
      ctx.strokeStyle = 'rgba(17,20,24,0.45)';
      ctx.fillStyle = 'rgba(17,20,24,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(4, 0);
      ctx.lineTo(0, 15);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('N', 0, -21);
      ctx.restore();

      // Title plate in bottom-left
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = 'rgba(17,20,24,0.18)';
      ctx.lineWidth = 1;
      ctx.fillRect(14, H - 48, 220, 34);
      ctx.strokeRect(14, H - 48, 220, 34);
      ctx.fillStyle = '#111418';
      ctx.font = '600 13px "Fraunces", Georgia, serif';
      ctx.fillText(doc.name, 24, H - 30);
      ctx.fillStyle = '#525a65';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(`${doc.gridScaleLabel} · ${doc.mode.toUpperCase()}`, 24, H - 19);
      ctx.restore();

      // Preview rect overlay
      if (previewRect) {
        const minX = Math.min(previewRect.x0, previewRect.x1);
        const minY = Math.min(previewRect.y0, previewRect.y1);
        const w = Math.abs(previewRect.x1 - previewRect.x0) + 1;
        const h = Math.abs(previewRect.y1 - previewRect.y0) + 1;
        ctx.save();
        ctx.fillStyle = 'rgba(29, 78, 216, 0.16)';
        ctx.strokeStyle = '#1D4ED8';
        ctx.lineWidth = 2;
        ctx.fillRect(minX * CELL_PX, minY * CELL_PX, w * CELL_PX, h * CELL_PX);
        ctx.strokeRect(minX * CELL_PX, minY * CELL_PX, w * CELL_PX, h * CELL_PX);
        ctx.restore();
      }
}
