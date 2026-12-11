import { useEffect, useRef, useState } from 'react';
import { Wind, X } from 'lucide-react';
import type { FlagDocument } from '../types/flag';
import { buildStandaloneSvg } from '../utils/exportFlag';
import { getFlagDimensions } from '../utils/flagGeometry';
import { FlagPreviewSvg } from './FlagPreviewSvg';

interface WavePreviewModalProps {
  doc: FlagDocument;
  onClose: () => void;
}

type BackdropMode = 'sky' | 'dark' | 'daylight';

export function WavePreviewModal({ doc, onClose }: WavePreviewModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [windSpeed, setWindSpeed] = useState(1.2);
  const [sheen, setSheen] = useState(0.55);
  const [backdrop, setBackdrop] = useState<BackdropMode>('sky');

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    const { width: flagW, height: flagH } = getFlagDimensions(doc.ratioW, doc.ratioH);
    const svgString = buildStandaloneSvg(doc, { width: 640, embedLargeAsDataUri: true });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = () => {
      if (disposed) return;

      // Pre-render crisp offscreen flag source
      const off = document.createElement('canvas');
      off.width = 560;
      off.height = Math.round((560 / flagW) * flagH);
      const offCtx = off.getContext('2d');
      if (!offCtx) return;
      offCtx.drawImage(img, 0, 0, off.width, off.height);

      const startTime = performance.now();

      const frame = (now: number) => {
        if (disposed) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        const t = ((now - startTime) / 1000) * windSpeed * 3.2;

        // Draw flagpole on left
        const poleX = 76;
        const topY = 48;
        const poleGrad = ctx.createLinearGradient(poleX - 5, 0, poleX + 5, 0);
        poleGrad.addColorStop(0, '#64748B');
        poleGrad.addColorStop(0.4, '#E2E8F0');
        poleGrad.addColorStop(1, '#334155');
        ctx.fillStyle = poleGrad;
        ctx.fillRect(poleX - 4, topY, 8, ch - topY);

        // Gold finial sphere
        ctx.beginPath();
        ctx.arc(poleX, topY - 4, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#E5A93C';
        ctx.fill();

        const drawW = Math.min(cw - 140, 480);
        const drawH = Math.min(ch - 120, Math.round((drawW / off.width) * off.height));
        const originX = poleX + 4;
        const originY = topY + 14;

        const slices = 160;
        const srcSliceW = off.width / slices;
        const dstSliceW = drawW / slices;

        for (let i = 0; i < slices; i++) {
          const u = i / slices;
          const amp = (4 + 14 * Math.pow(u, 1.15));
          const wave1 = Math.sin(u * 7.5 - t) * amp;
          const wave2 = Math.sin(u * 13.0 - t * 1.45) * (amp * 0.28);
          const dy = wave1 + wave2;
          const droop = u * u * 10;

          // Derivative for shading folds
          const slope =
            Math.cos(u * 7.5 - t) * 0.75 + Math.cos(u * 13.0 - t * 1.45) * 0.25;

          const sx = i * srcSliceW;
          const dx = originX + i * dstSliceW;
          const yPos = originY + dy + droop;

          ctx.drawImage(
            off,
            sx,
            0,
            srcSliceW + 0.5,
            off.height,
            dx,
            yPos,
            dstSliceW + 0.8,
            drawH
          );

          // Specular highlight / shadow fold overlay
          if (sheen > 0) {
            const shade = slope * sheen * 0.26 * Math.min(1, u * 3);
            if (shade > 0) {
              ctx.fillStyle = `rgba(255,255,255,${shade.toFixed(3)})`;
              ctx.fillRect(dx, yPos, dstSliceW + 0.8, drawH);
            } else if (shade < 0) {
              ctx.fillStyle = `rgba(0,0,0,${Math.abs(shade).toFixed(3)})`;
              ctx.fillRect(dx, yPos, dstSliceW + 0.8, drawH);
            }
          }
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);
    };
    img.src = url;

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      URL.revokeObjectURL(url);
    };
  }, [doc, windSpeed, sheen]);

  const bgClass =
    backdrop === 'sky'
      ? 'bg-gradient-to-b from-[#1E3A5F] via-[#3B6B9B] to-[#8DB3D1]'
      : backdrop === 'daylight'
        ? 'bg-gradient-to-b from-[#CBD5E1] to-[#E2E8F0]'
        : 'bg-[#0D0F14]';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-[#151821] border border-[#2A303E] rounded-xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-[#2A303E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="text-sm font-semibold text-slate-100">
              Live Cloth Wave &amp; Distance Recognition Preview
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#1C202B] text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`relative w-full h-[360px] flex items-center justify-center ${bgClass}`}>
          <canvas ref={canvasRef} width={680} height={360} className="w-full h-full object-contain" />
        </div>

        {/* Controls + Small-Scale Strip */}
        <div className="p-4 border-t border-[#2A303E] bg-[#10131A] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 flex-wrap">
            <label className="text-xs text-slate-300 flex items-center gap-2">
              <span>Wind</span>
              <input
                type="range"
                min={0.3}
                max={2.4}
                step={0.1}
                value={windSpeed}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
                className="w-24 accent-[#38BDF8]"
              />
            </label>

            <label className="text-xs text-slate-300 flex items-center gap-2">
              <span>Cloth Folds</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sheen}
                onChange={(e) => setSheen(Number(e.target.value))}
                className="w-24 accent-[#E5A93C]"
              />
            </label>

            <div className="flex items-center gap-1">
              {(['sky', 'dark', 'daylight'] as BackdropMode[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBackdrop(b)}
                  className={`px-2 py-1 rounded text-[11px] capitalize border ${
                    backdrop === b
                      ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                      : 'bg-[#1C202B] border-[#2A303E] text-slate-400'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Distance Recognition Strip */}
          <div className="flex items-center gap-2.5 bg-[#151821] border border-[#2A303E] rounded-lg px-3 py-1.5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Distance</span>
            <div className="w-14 aspect-[3/2]">
              <FlagPreviewSvg doc={doc} />
            </div>
            <div className="w-8 aspect-[3/2]">
              <FlagPreviewSvg doc={doc} />
            </div>
            <div className="w-5 aspect-[3/2]">
              <FlagPreviewSvg doc={doc} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
