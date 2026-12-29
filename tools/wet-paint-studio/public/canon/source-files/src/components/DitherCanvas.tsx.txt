import { useEffect, useRef } from 'react';
import { NIGHT_BLEEDS, type NightBleedId } from '../game/nightBleed';

/** Standard 4x4 Bayer ordered-dither threshold matrix normalized 0..15. */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export type DitherSceneMode =
  | 'sky'
  | 'fan_light'
  | 'room_blinds'
  | 'doorway_rain'
  | 'aftermath_rain'
  | 'portrait_halo';

interface DitherCanvasProps {
  mode: DitherSceneMode;
  width?: number;
  height?: number;
  bleed?: NightBleedId;
  bleedIntensity?: number; // 0 to 1
  className?: string;
  animate?: boolean;
}

/**
 * Pure 1-bit HTML5 Canvas engine.
 * Every pixel is strictly #000000, #FFFFFF, optional #E01616,
 * or (during a night bleed) the single extra colour bleeding in and warping the Bayer matrix.
 */
export function DitherCanvas({
  mode,
  width = 160,
  height = 96,
  bleed = 'none',
  bleedIntensity = 0,
  className = '',
  animate = true,
}: DitherCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spec = NIGHT_BLEEDS[bleed];
    const paletteRgb = spec.palette.map(hexToRgb);
    const redRgb: [number, number, number] = [224, 22, 22];

    let rafId = 0;
    let startTime = performance.now();
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const img = ctx.createImageData(width, height);
      const data = img.data;
      const mix = bleed === 'none' ? 0 : Math.max(0, Math.min(1, bleedIntensity));
      const warp = mix * spec.warpStrength;

      for (let y = 0; y < height; y++) {
        const ny = y / height;
        for (let x = 0; x < width; x++) {
          const nx = x / width;

          // Warp sampling coords only during a drug-night bleed
          const wx =
            warp > 0
              ? x + Math.sin(ny * 10 + elapsed * 3.2) * warp * 5.5
              : x;
          const wy =
            warp > 0
              ? y + Math.cos(nx * 8 - elapsed * 2.6) * warp * 4.0
              : y;

          // Base luminance [0,1] computed purely mathematically for ordered dithering
          let lum = 0;
          let redMask = false;

          if (mode === 'sky') {
            // Slanted storm spotlight from upper-right fading through dither bands to solid ink
            const beam = 1 - Math.abs(nx - 0.68 + ny * 0.28) * 3.0;
            lum = Math.max(0.06, Math.min(0.92, (1 - ny) * 0.58 + Math.max(0, beam) * 0.45));
            // Subtle monsoon bands
            if (((Math.floor(wx + wy * 0.35 + elapsed * 22) % 19) + 19) % 19 === 0 && ny < 0.85) {
              lum = 1.0;
            }
          } else if (mode === 'fan_light') {
            // Harsh overhead cone + slanted blind bars on left
            const dx = nx - 0.52;
            const cone = 1 - Math.abs(dx) / (0.12 + ny * 0.46);
            lum = Math.max(0.04, Math.min(0.9, cone * 0.72 * (1 - ny * 0.35)));
            if (nx < 0.32 && ny > 0.24 && ny < 0.78) {
              const blind = Math.sin((ny * 14 + nx * 1.4) * Math.PI);
              lum = blind > 0.15 ? 0.96 : 0.0;
            }
          } else if (mode === 'room_blinds') {
            // Hard slanted window-blind shafts cutting diagonally across bare wall
            const diag = ny * 11 + nx * 4.2;
            const slat = diag - Math.floor(diag);
            const falloff = Math.max(0, 1 - Math.hypot(nx - 0.5, ny - 0.35) * 1.25);
            lum = slat > 0.42 ? falloff * 0.85 : falloff * 0.14;
            if (ny > 0.74) {
              lum = Math.max(lum, (ny - 0.74) * 1.4);
            }
          } else if (mode === 'doorway_rain') {
            // Blown-out bright doorway backlight breaking into dense dither toward corners
            const edgeDist = Math.abs(nx - 0.5);
            lum = edgeDist < 0.26 ? 0.92 - ny * 0.16 : 0.18 * (1 - edgeDist);
            const rainHit = ((Math.floor(wx * 1.2 + wy * 0.4 + elapsed * 36) % 13) + 13) % 13 === 0;
            if (rainHit && edgeDist < 0.38) {
              lum = edgeDist < 0.24 ? 0.0 : 1.0;
            }
          } else if (mode === 'aftermath_rain') {
            const beam = 1 - Math.abs(nx - 0.5) * 2.1;
            lum = Math.max(0.05, beam * (0.95 - ny * 0.35));
            const rain = ((Math.floor(wx + wy * 0.35 + elapsed * 30) % 11) + 11) % 11 === 0;
            if (rain) lum = lum > 0.5 ? 0.0 : 1.0;
          } else {
            // portrait_halo: dramatic asymmetric stippled rim behind character bust
            const dist = Math.hypot((nx - 0.5) * 1.05, ny - 0.42);
            const blind = Math.sin((ny * 9 + nx * 3) * Math.PI);
            lum = Math.max(0.04, 0.72 - dist * 1.05 + (blind > 0.35 ? 0.16 : -0.1));
            if (dist < 0.18 && bleed !== 'none' && mix > 0.25) {
              redMask = false;
            }
          }

          // Ordered 4x4 Bayer threshold (warps index coordinates during drug bleed)
          const bx = ((Math.floor(wx) % 4) + 4) % 4;
          const by = ((Math.floor(wy) % 4) + 4) % 4;
          const threshold = (BAYER_4X4[by][bx] + 0.5) / 16;

          const idx = (y * width + x) * 4;
          let r = 0;
          let g = 0;
          let b = 0;

          if (redMask) {
            [r, g, b] = redRgb;
          } else if (mix > 0 && lum > 0.18 && lum < 0.9) {
            // Extra colour bleeds strictly through the ordered dither matrix — zero smooth blending!
            const bleedBand = Math.sin(nx * 14 - ny * 8 + elapsed * 4.5) * 0.5 + 0.5;
            if (bleedBand < mix * 0.85 && lum > threshold * 0.92) {
              const pIdx =
                paletteRgb.length === 1
                  ? 0
                  : ((Math.floor((nx + ny) * 6 + elapsed * 4) % paletteRgb.length) + paletteRgb.length) %
                    paletteRgb.length;
              [r, g, b] = paletteRgb[pIdx];
            } else if (lum > threshold) {
              r = 255; g = 255; b = 255;
            }
          } else if (lum > threshold) {
            r = 255;
            g = 255;
            b = 255;
          }

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }

      ctx.putImageData(img, 0, 0);

      // Keep rain/warp animating only when animate=true and not reduced motion
      const shouldLoop = animate && !reduced && (mix > 0 || mode !== 'portrait_halo');
      if (shouldLoop) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    // Throttle to ~15fps look for authentic graphic 1-bit grit
    let lastTick = 0;
    const tick = (now: number) => {
      if (now - lastTick >= 72 || lastTick === 0) {
        lastTick = now;
        drawFrame(now);
      } else if (animate && !reduced) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      if (animate && !reduced && (bleed !== 'none' || mode !== 'portrait_halo')) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [animate, bleed, bleedIntensity, height, mode, width]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`pixelated block ${className}`}
      aria-hidden="true"
    />
  );
}
