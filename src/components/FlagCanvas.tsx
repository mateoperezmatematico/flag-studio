import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Maximize2,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { FlagDocument, FlagLayer, GuideStyle, LayerAlignTarget, PositionedLayer } from '../types/flag';
import {
  buildAllClipRegionDefs,
  buildCutEffectFilterMarkup,
  getFlagCutPath,
  getFlagDimensions,
  getLayerBox,
  getMaskContentTransform,
  getRotatedLayerBounds,
  isPositionedLayer,
} from '../utils/flagGeometry';
import { parseSvgAsMask } from '../utils/svgProcessor';
import { LayerRenderer } from './LayerRenderer';

interface FlagCanvasProps {
  doc: FlagDocument;
  selectedLayer: FlagLayer | null;
  selectedLayerIds: string[];
  guideStyle: GuideStyle;
  onSelectLayer: (id: string | null) => void;
  onToggleSelectLayer: (id: string) => void;
  onUpdateLayer: (id: string, patch: Partial<FlagLayer>, recordHistory?: boolean) => void;
  onCommitSnapshot: (snapshot: FlagDocument) => void;
  onAlignLayer: (id: string, align: LayerAlignTarget) => void;
  onMoveStep: (id: string, delta: -1 | 1) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenEditSvg: (layerId: string) => void;
  onDropSvgFile: (svgText: string, fileName: string) => void;
}

type DragMode =
  | {
      kind: 'move';
      layerId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origPositions: Record<string, { x: number; y: number }>;
      snapshot: FlagDocument;
    }
  | {
      kind: 'resize';
      layerId: string;
      handle: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      origRot: number;
      snapshot: FlagDocument;
    }
  | {
      kind: 'rotate';
      layerId: string;
      cxScreen: number;
      cyScreen: number;
      startAngle: number;
      origRot: number;
      snapshot: FlagDocument;
    }
  | {
      kind: 'pan';
      startClientX: number;
      startClientY: number;
      origPanX: number;
      origPanY: number;
    };

export function FlagCanvas({
  doc,
  selectedLayer,
  selectedLayerIds,
  guideStyle,
  onSelectLayer,
  onToggleSelectLayer,
  onUpdateLayer,
  onCommitSnapshot,
  onAlignLayer,
  onMoveStep,
  onDuplicate,
  onDelete,
  onOpenEditSvg,
  onDropSvgFile,
}: FlagCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [drag, setDrag] = useState<DragMode | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });
  const [fileDragOver, setFileDragOver] = useState(false);

  const { width: canvasW, height: canvasH } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const cutPath = getFlagCutPath(doc.cut, canvasW, canvasH);

  const activeCustomMask = doc.cut === 'custom-svg' && doc.customMask ? doc.customMask : null;
  const parsedMask = useMemo(() => {
    if (!activeCustomMask) return null;
    const res = parseSvgAsMask(activeCustomMask.rawSvg, 'studio_mask', activeCustomMask.viewBox);
    return res.ok ? res : null;
  }, [activeCustomMask]);

  const [maskBlobUrl, setMaskBlobUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!parsedMask || !parsedMask.isLarge) {
      setMaskBlobUrl(null);
      return;
    }
    const url = URL.createObjectURL(
      new Blob([parsedMask.maskSvg], { type: 'image/svg+xml;charset=utf-8' })
    );
    setMaskBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [parsedMask]);

  const maskPar =
    activeCustomMask?.fit === 'none'
      ? 'none'
      : activeCustomMask?.fit === 'slice'
        ? 'xMidYMid slice'
        : 'xMidYMid meet';

  const cantonDiv = doc.layers.find((l) => l.type === 'division' && l.kind === 'canton');
  const cantonW =
    cantonDiv && cantonDiv.type === 'division' ? canvasW * cantonDiv.cantonWidth : canvasW * 0.44;
  const cantonH =
    cantonDiv && cantonDiv.type === 'division' ? canvasH * cantonDiv.cantonHeight : canvasH * 0.52;

  const fitZoom = () => {
    const el = containerRef.current;
    if (!el) return;
    const padX = 96;
    const padY = 120;
    const zx = (el.clientWidth - padX) / canvasW;
    const zy = (el.clientHeight - padY) / canvasH;
    const next = Math.max(0.25, Math.min(1.5, Math.min(zx, zy)));
    setZoom(Number(next.toFixed(2)));
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    fitZoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.ratioW, doc.ratioH]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!drag) return;

    const getSvgScale = () => {
      const el = svgRef.current;
      if (!el) return 1;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 ? canvasW / rect.width : 1;
    };

    const onMove = (e: PointerEvent) => {
      if (drag.kind === 'pan') {
        setPan({
          x: drag.origPanX + (e.clientX - drag.startClientX),
          y: drag.origPanY + (e.clientY - drag.startClientY),
        });
        return;
      }

      if (drag.kind === 'rotate') {
        const ang = (Math.atan2(e.clientY - drag.cyScreen, e.clientX - drag.cxScreen) * 180) / Math.PI;
        let nextRot = drag.origRot + (ang - drag.startAngle);
        if (e.shiftKey) {
          nextRot = Math.round(nextRot / 15) * 15;
        }
        nextRot = (((nextRot + 180) % 360) + 360) % 360 - 180;
        onUpdateLayer(drag.layerId, { rotation: Math.round(nextRot) }, false);
        return;
      }

      const scale = getSvgScale();
      const dxSvg = (e.clientX - drag.startClientX) * scale;
      const dySvg = (e.clientY - drag.startClientY) * scale;

      if (drag.kind === 'move') {
        let cx = drag.origX * canvasW + dxSvg;
        let cy = drag.origY * canvasH + dySvg;
        let gx: number | null = null;
        let gy: number | null = null;

        if (!e.altKey) {
          const movingLayer = doc.layers.find((l) => l.id === drag.layerId);
          const eff =
            movingLayer && isPositionedLayer(movingLayer)
              ? getRotatedLayerBounds(movingLayer, canvasW, canvasH)
              : { effW: 0, effH: 0 };
          const halfW = eff.effW / 2;
          const halfH = eff.effH / 2;
          const thresh = 12;

          // Pick closest candidate for X (edges, corners, center, thirds/quarters, edges-to-midline)
          const xCandidates: { target: number; guide: number }[] = [
            { target: halfW, guide: 0 },
            { target: canvasW - halfW, guide: canvasW },
            { target: canvasW * 0.5, guide: canvasW * 0.5 },
            { target: canvasW * 0.5 + halfW, guide: canvasW * 0.5 },
            { target: canvasW * 0.5 - halfW, guide: canvasW * 0.5 },
            { target: canvasW * 0.25, guide: canvasW * 0.25 },
            { target: canvasW / 3, guide: canvasW / 3 },
            { target: (canvasW * 2) / 3, guide: (canvasW * 2) / 3 },
            { target: canvasW * 0.75, guide: canvasW * 0.75 },
          ];
          let bestDx = thresh;
          for (const cand of xCandidates) {
            const dist = Math.abs(cx - cand.target);
            if (dist < bestDx) {
              bestDx = dist;
              cx = cand.target;
              gx = cand.guide;
            }
          }

          // Pick closest candidate for Y
          const yCandidates: { target: number; guide: number }[] = [
            { target: halfH, guide: 0 },
            { target: canvasH - halfH, guide: canvasH },
            { target: canvasH * 0.5, guide: canvasH * 0.5 },
            { target: canvasH * 0.5 + halfH, guide: canvasH * 0.5 },
            { target: canvasH * 0.5 - halfH, guide: canvasH * 0.5 },
            { target: canvasH * 0.25, guide: canvasH * 0.25 },
            { target: canvasH / 3, guide: canvasH / 3 },
            { target: (canvasH * 2) / 3, guide: (canvasH * 2) / 3 },
            { target: canvasH * 0.75, guide: canvasH * 0.75 },
          ];
          let bestDy = thresh;
          for (const cand of yCandidates) {
            const dist = Math.abs(cy - cand.target);
            if (dist < bestDy) {
              bestDy = dist;
              cy = cand.target;
              gy = cand.guide;
            }
          }
        }
        setSnapGuides({ x: gx, y: gy });
        const dxNorm = cx / canvasW - drag.origX;
        const dyNorm = cy / canvasH - drag.origY;
        const entries = Object.entries(drag.origPositions);
        if (entries.length <= 1) {
          onUpdateLayer(
            drag.layerId,
            { x: Number((cx / canvasW).toFixed(6)), y: Number((cy / canvasH).toFixed(6)) },
            false
          );
        } else {
          for (const [id, origPos] of entries) {
            onUpdateLayer(
              id,
              {
                x: Number((origPos.x + dxNorm).toFixed(6)),
                y: Number((origPos.y + dyNorm).toFixed(6)),
              },
              false
            );
          }
        }
      } else if (drag.kind === 'resize') {
        const theta = ((drag.origRot || 0) * Math.PI) / 180;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        // Project pointer delta into the layer's local rotated coordinate frame
        const localDx = dxSvg * cos + dySvg * sin;
        const localDy = -dxSvg * sin + dySvg * cos;

        const sx = drag.handle.includes('e') ? 1 : drag.handle.includes('w') ? -1 : 0;
        const sy = drag.handle.includes('s') ? 1 : drag.handle.includes('n') ? -1 : 0;

        const origCx = drag.origX * canvasW;
        const origCy = drag.origY * canvasH;
        const origWpx = Math.max(12, drag.origW * canvasH);
        const origHpx = Math.max(12, drag.origH * canvasH);
        const minPx = Math.max(12, 0.04 * canvasH);
        const aspect = origWpx / origHpx;

        const fromCenter = e.altKey;
        const mult = fromCenter ? 2 : 1;

        let nwPx = sx !== 0 ? Math.max(minPx, origWpx + sx * localDx * mult) : origWpx;
        let nhPx = sy !== 0 ? Math.max(minPx, origHpx + sy * localDy * mult) : origHpx;

        const isCorner = sx !== 0 && sy !== 0;
        const lockRatio = isCorner ? !e.shiftKey : e.shiftKey;
        if (lockRatio) {
          if (isCorner) {
            const relX = Math.abs(nwPx - origWpx) / origWpx;
            const relY = Math.abs(nhPx - origHpx) / origHpx;
            if (relX >= relY) {
              nhPx = Math.max(minPx, nwPx / aspect);
              nwPx = nhPx * aspect;
            } else {
              nwPx = Math.max(minPx, nhPx * aspect);
              nhPx = nwPx / aspect;
            }
          } else if (sx !== 0) {
            nhPx = Math.max(minPx, nwPx / aspect);
            nwPx = nhPx * aspect;
          } else if (sy !== 0) {
            nwPx = Math.max(minPx, nhPx * aspect);
            nhPx = nwPx / aspect;
          }
        }

        let gx: number | null = null;
        let gy: number | null = null;

        // Magnetic snapping of moving edge(s) to flag sides, corners, centerlines, thirds & quarters
        if (!fromCenter && Math.abs(sin) < 1e-4) {
          const thresh = 12;
          const worldSx = sx * Math.sign(cos || 1);
          const worldSy = sy * Math.sign(cos || 1);
          const snapTargetsX = [
            0,
            canvasW * 0.25,
            canvasW / 3,
            canvasW * 0.5,
            (canvasW * 2) / 3,
            canvasW * 0.75,
            canvasW,
          ];
          const snapTargetsY = [
            0,
            canvasH * 0.25,
            canvasH / 3,
            canvasH * 0.5,
            (canvasH * 2) / 3,
            canvasH * 0.75,
            canvasH,
          ];

          const anchorX = origCx - worldSx * (origWpx / 2);
          const anchorY = origCy - worldSy * (origHpx / 2);

          let bestX: { target: number; dist: number; nextW: number } | null = null;
          if (worldSx !== 0) {
            const movingX = anchorX + worldSx * nwPx;
            for (const t of snapTargetsX) {
              const nextW = worldSx * (t - anchorX);
              if (nextW < minPx) continue;
              const dist = Math.abs(movingX - t);
              if (dist < thresh && (!bestX || dist < bestX.dist)) {
                bestX = { target: t, dist, nextW };
              }
            }
          }

          let bestY: { target: number; dist: number; nextH: number } | null = null;
          if (worldSy !== 0) {
            const movingY = anchorY + worldSy * nhPx;
            for (const t of snapTargetsY) {
              const nextH = worldSy * (t - anchorY);
              if (nextH < minPx) continue;
              const dist = Math.abs(movingY - t);
              if (dist < thresh && (!bestY || dist < bestY.dist)) {
                bestY = { target: t, dist, nextH };
              }
            }
          }

          if (!lockRatio) {
            if (bestX) {
              nwPx = bestX.nextW;
              gx = bestX.target;
            }
            if (bestY) {
              nhPx = bestY.nextH;
              gy = bestY.target;
            }
          } else if (bestX || bestY) {
            const useX = Boolean(bestX && (!bestY || bestX.dist <= bestY.dist));
            if (useX && bestX) {
              const candH = Math.max(minPx, bestX.nextW / aspect);
              nwPx = candH * aspect;
              nhPx = candH;
              gx = bestX.target;
            } else if (bestY) {
              const candW = Math.max(minPx, bestY.nextH * aspect);
              nwPx = candW;
              nhPx = candW / aspect;
              gy = bestY.target;
            }

            // Highlight secondary edge guide too if it happens to land flush on a snap line
            if (gx === null && worldSx !== 0) {
              const resX = anchorX + worldSx * nwPx;
              const hitX = snapTargetsX.find((t) => Math.abs(resX - t) <= 1);
              if (hitX !== undefined) gx = hitX;
            }
            if (gy === null && worldSy !== 0) {
              const resY = anchorY + worldSy * nhPx;
              const hitY = snapTargetsY.find((t) => Math.abs(resY - t) <= 1);
              if (hitY !== undefined) gy = hitY;
            }
          }
        }

        setSnapGuides({ x: gx, y: gy });

        let newCx = origCx;
        let newCy = origCy;

        if (!fromCenter) {
          // Shift center by half the size change toward the dragged handle so the opposite edge/corner stays anchored
          const shiftLocalX = (sx * (nwPx - origWpx)) / 2;
          const shiftLocalY = (sy * (nhPx - origHpx)) / 2;
          newCx = origCx + shiftLocalX * cos - shiftLocalY * sin;
          newCy = origCy + shiftLocalX * sin + shiftLocalY * cos;
        }

        onUpdateLayer(
          drag.layerId,
          {
            x: Number((newCx / canvasW).toFixed(6)),
            y: Number((newCy / canvasH).toFixed(6)),
            width: Number((nwPx / canvasH).toFixed(6)),
            height: Number((nhPx / canvasH).toFixed(6)),
          },
          false
        );
      }
    };

    const onUp = () => {
      if (drag.kind !== 'pan') {
        onCommitSnapshot(drag.snapshot);
      }
      setDrag(null);
      setSnapGuides({ x: null, y: null });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [drag, canvasW, canvasH, onUpdateLayer, onCommitSnapshot]);

  const handleLayerPointerDown = (e: React.PointerEvent<SVGGElement>, layer: FlagLayer) => {
    if (spacePressed || e.button === 1) return;
    e.stopPropagation();
    if (e.shiftKey) {
      onToggleSelectLayer(layer.id);
      return;
    }
    const alreadyInMulti = selectedLayerIds.includes(layer.id) && selectedLayerIds.length > 1;
    let moveIds = alreadyInMulti ? selectedLayerIds : [layer.id];
    if (!alreadyInMulti) {
      onSelectLayer(layer.id);
      if (layer.groupId) {
        moveIds = doc.layers.filter((l) => l.groupId === layer.groupId).map((l) => l.id);
      }
    }
    if (layer.locked || !isPositionedLayer(layer)) return;
    const origPositions: Record<string, { x: number; y: number }> = {};
    for (const id of moveIds) {
      const target = doc.layers.find((l) => l.id === id);
      if (target && isPositionedLayer(target) && !target.locked) {
        origPositions[id] = { x: target.x, y: target.y };
      }
    }
    setDrag({
      kind: 'move',
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origPositions,
      snapshot: doc,
    });
  };

  const handleBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (spacePressed || e.button === 1) {
      e.preventDefault();
      setDrag({
        kind: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      });
      return;
    }
    if (e.target === e.currentTarget) {
      onSelectLayer(null);
    }
  };

  const startResize = (e: React.PointerEvent, layer: PositionedLayer, handle: string) => {
    e.stopPropagation();
    if (layer.locked) return;
    setDrag({
      kind: 'resize',
      layerId: layer.id,
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      origRot: layer.rotation,
      snapshot: doc,
    });
  };

  const startRotate = (e: React.PointerEvent, layer: PositionedLayer) => {
    e.stopPropagation();
    if (layer.locked || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cxScreen = rect.left + layer.x * rect.width;
    const cyScreen = rect.top + layer.y * rect.height;
    const startAngle = (Math.atan2(e.clientY - cyScreen, e.clientX - cxScreen) * 180) / Math.PI;
    setDrag({
      kind: 'rotate',
      layerId: layer.id,
      cxScreen,
      cyScreen,
      startAngle,
      origRot: layer.rotation,
      snapshot: doc,
    });
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setFileDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml')) {
      const text = await file.text();
      onDropSvgFile(text, file.name.replace(/\.svg$/i, ''));
    }
  };

  const selPositioned =
    selectedLayer && selectedLayer.visible && isPositionedLayer(selectedLayer) ? selectedLayer : null;
  const selBox = selPositioned ? getLayerBox(selPositioned, canvasW, canvasH) : null;

  const clipRegionDefs = useMemo(
    () => buildAllClipRegionDefs('studio', canvasW, canvasH, cantonW, cantonH),
    [canvasW, canvasH, cantonW, cantonH]
  );

  const filterMarkup = buildCutEffectFilterMarkup(
    'studio-cut-fx',
    doc.cutOutlineColor,
    doc.cutOutlineWidth ?? 0,
    Boolean(doc.cutShadow)
  );
  const maskContentTransform = getMaskContentTransform(activeCustomMask, canvasW, canvasH);

  const multiSelectBounds = useMemo(() => {
    if (selectedLayerIds.length <= 1) return null;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let count = 0;
    for (const id of selectedLayerIds) {
      const l = doc.layers.find((item) => item.id === id);
      if (!l || !l.visible || !isPositionedLayer(l)) continue;
      const b = getRotatedLayerBounds(l, canvasW, canvasH);
      minX = Math.min(minX, b.cx - b.effW / 2);
      maxX = Math.max(maxX, b.cx + b.effW / 2);
      minY = Math.min(minY, b.cy - b.effH / 2);
      maxY = Math.max(maxY, b.cy + b.effH / 2);
      count += 1;
    }
    if (count <= 1) return null;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }, [selectedLayerIds, doc.layers, canvasW, canvasH]);

  return (
    <main
      ref={containerRef}
      onPointerDown={handleBgPointerDown}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
          const factor = e.deltaY < 0 ? 1.07 : 0.93;
          setZoom((z) => Number(Math.max(0.2, Math.min(3, z * factor)).toFixed(2)));
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setFileDragOver(true);
      }}
      onDragLeave={() => setFileDragOver(false)}
      onDrop={handleDrop}
      className={`flex-1 relative bg-[#0D0F14] overflow-hidden flex items-center justify-center select-none ${
        spacePressed ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      {/* Subtle Radial Studio Spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.06) 0%, rgba(13,15,20,0) 65%)',
        }}
      />

      {/* Drop overlay */}
      {fileDragOver && (
        <div className="absolute inset-4 z-40 rounded-2xl border-2 border-dashed border-[#E5A93C] bg-[#0D0F14]/85 flex flex-col items-center justify-center gap-2 pointer-events-none">
          <Code2 className="w-10 h-10 text-[#E5A93C]" />
          <div className="text-sm font-semibold text-slate-100">Drop .svg file to import as layer</div>
        </div>
      )}

      {/* Zoomed Canvas Wrapper */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px)`,
          width: `${canvasW * zoom}px`,
          height: `${canvasH * zoom}px`,
        }}
        className="relative shadow-[0_24px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/10 studio-checkerboard"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${canvasW} ${canvasH}`}
          className="w-full h-full overflow-visible block"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) onSelectLayer(null);
          }}
        >
          <defs>
            <clipPath id="studio-cut-clip">
              <path d={cutPath} />
            </clipPath>
            {parsedMask && (
              <mask
                id="studio-cut-mask"
                maskUnits="userSpaceOnUse"
                x={0}
                y={0}
                width={canvasW}
                height={canvasH}
                style={{ maskType: 'luminance' }}
              >
                {parsedMask.isLarge ? (
                  maskBlobUrl && (
                    <image
                      href={maskBlobUrl}
                      x={0}
                      y={0}
                      width={canvasW}
                      height={canvasH}
                      preserveAspectRatio={maskPar}
                    />
                  )
                ) : (
                  <svg
                    x={0}
                    y={0}
                    width={canvasW}
                    height={canvasH}
                    viewBox={parsedMask.viewBox}
                    preserveAspectRatio={maskPar}
                    dangerouslySetInnerHTML={{ __html: parsedMask.innerMarkup }}
                  />
                )}
              </mask>
            )}
            <g dangerouslySetInnerHTML={{ __html: clipRegionDefs }} />
            {filterMarkup && <g dangerouslySetInnerHTML={{ __html: filterMarkup }} />}
          </defs>

          <g filter={filterMarkup ? 'url(#studio-cut-fx)' : undefined}>
          <g
            clipPath={parsedMask ? undefined : 'url(#studio-cut-clip)'}
            mask={parsedMask ? 'url(#studio-cut-mask)' : undefined}
          >
            <g transform={maskContentTransform}>
            <rect
              x={0}
              y={0}
              width={canvasW}
              height={canvasH}
              fill={doc.backgroundColor}
              onPointerDown={(e) => {
                if (!spacePressed) {
                  e.stopPropagation();
                  onSelectLayer(null);
                }
              }}
            />

            {doc.layers.map((layer) => (
              <LayerRenderer
                key={layer.id}
                layer={layer}
                canvasW={canvasW}
                canvasH={canvasH}
                cut={doc.cut}
                idScope="studio"
                interactive
                onPointerDown={handleLayerPointerDown}
              />
            ))}
            </g>
          </g>
          </g>

          {/* Flag Cut Outline (hidden for custom SVG masks) */}
          {!parsedMask && (
            <path
              d={cutPath}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={1.5 / zoom}
              pointerEvents="none"
            />
          )}

          {/* Vexillology Construction Guides */}
          {guideStyle !== 'none' && (
            <g pointerEvents="none" stroke="rgba(56,189,248,0.45)" strokeWidth={1.2 / zoom} strokeDasharray={`${6 / zoom} ${4 / zoom}`}>
              <line x1={canvasW / 2} y1={0} x2={canvasW / 2} y2={canvasH} />
              <line x1={0} y1={canvasH / 2} x2={canvasW} y2={canvasH / 2} />
              {(guideStyle === 'thirds' || guideStyle === 'vexillology') && (
                <>
                  <line x1={canvasW / 3} y1={0} x2={canvasW / 3} y2={canvasH} />
                  <line x1={(canvasW * 2) / 3} y1={0} x2={(canvasW * 2) / 3} y2={canvasH} />
                  <line x1={0} y1={canvasH / 3} x2={canvasW} y2={canvasH / 3} />
                  <line x1={0} y1={(canvasH * 2) / 3} x2={canvasW} y2={(canvasH * 2) / 3} />
                </>
              )}
              {guideStyle === 'vexillology' && (
                <>
                  <line x1={0} y1={0} x2={canvasW} y2={canvasH} stroke="rgba(229,169,60,0.35)" />
                  <line x1={canvasW} y1={0} x2={0} y2={canvasH} stroke="rgba(229,169,60,0.35)" />
                  <rect
                    x={0}
                    y={0}
                    width={canvasW * 0.44}
                    height={canvasH * 0.52}
                    fill="none"
                    stroke="rgba(229,169,60,0.4)"
                  />
                </>
              )}
            </g>
          )}

          {/* Magnetic Snap Guides */}
          {snapGuides.x !== null && (
            <line
              x1={snapGuides.x}
              y1={0}
              x2={snapGuides.x}
              y2={canvasH}
              stroke="#38BDF8"
              strokeWidth={2.5 / zoom}
              pointerEvents="none"
            />
          )}
          {snapGuides.y !== null && (
            <line
              x1={0}
              y1={snapGuides.y}
              x2={canvasW}
              y2={snapGuides.y}
              stroke="#38BDF8"
              strokeWidth={2.5 / zoom}
              pointerEvents="none"
            />
          )}

          {/* Combined Multi-Select / Group Bounding Box */}
          {multiSelectBounds && (
            <rect
              x={multiSelectBounds.x}
              y={multiSelectBounds.y}
              width={multiSelectBounds.w}
              height={multiSelectBounds.h}
              fill="none"
              stroke="#E5A93C"
              strokeWidth={1.6 / zoom}
              strokeDasharray={`${5 / zoom} ${4 / zoom}`}
              pointerEvents="none"
            />
          )}

          {/* Selection Overlay Box & Handles */}
          {selPositioned && selBox && !selPositioned.locked && (
            <g
              transform={`translate(${selBox.cx}, ${selBox.cy}) rotate(${selPositioned.rotation}) translate(${-selBox.w / 2}, ${-selBox.h / 2})`}
            >
              <rect
                x={0}
                y={0}
                width={selBox.w}
                height={selBox.h}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={1.8 / zoom}
                pointerEvents="none"
              />

              {/* Rotation stem + handle */}
              <line
                x1={selBox.w / 2}
                y1={0}
                x2={selBox.w / 2}
                y2={-24 / zoom}
                stroke="#38BDF8"
                strokeWidth={1.5 / zoom}
                pointerEvents="none"
              />
              <circle
                cx={selBox.w / 2}
                cy={-26 / zoom}
                r={5.5 / zoom}
                fill="#E5A93C"
                stroke="#0D0F14"
                strokeWidth={1.5 / zoom}
                className="cursor-grab"
                onPointerDown={(e) => startRotate(e, selPositioned)}
              />

              {/* 8 Resize Handles */}
              {[
                { key: 'nw', x: 0, y: 0, cursor: 'nwse-resize' },
                { key: 'n', x: selBox.w / 2, y: 0, cursor: 'ns-resize' },
                { key: 'ne', x: selBox.w, y: 0, cursor: 'nesw-resize' },
                { key: 'e', x: selBox.w, y: selBox.h / 2, cursor: 'ew-resize' },
                { key: 'se', x: selBox.w, y: selBox.h, cursor: 'nwse-resize' },
                { key: 's', x: selBox.w / 2, y: selBox.h, cursor: 'ns-resize' },
                { key: 'sw', x: 0, y: selBox.h, cursor: 'nesw-resize' },
                { key: 'w', x: 0, y: selBox.h / 2, cursor: 'ew-resize' },
              ].map((h) => {
                const size = 9 / zoom;
                return (
                  <rect
                    key={h.key}
                    x={h.x - size / 2}
                    y={h.y - size / 2}
                    width={size}
                    height={size}
                    rx={1.5 / zoom}
                    fill="#F8FAFC"
                    stroke="#38BDF8"
                    strokeWidth={1.6 / zoom}
                    style={{ cursor: h.cursor }}
                    onPointerDown={(e) => startResize(e, selPositioned, h.key)}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Floating Selection Quick-Bar */}
      {selectedLayer && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-16px)] overflow-x-auto bg-[#151821]/95 backdrop-blur border border-[#2A303E] rounded-lg px-2 py-1 flex items-center gap-1 shadow-xl">
          <span className="hidden xl:inline text-[11px] font-medium text-slate-300 px-1.5 max-w-[130px] truncate">
            {selectedLayer.name}
          </span>
          <div className="hidden xl:block h-4 w-px bg-[#2A303E]" />

          {isPositionedLayer(selectedLayer) && (
            <>
              <button
                type="button"
                title="Center Horizontally"
                onClick={() => onAlignLayer(selectedLayer.id, 'center-x')}
                className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
              >
                <AlignCenterHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Center Vertically"
                onClick={() => onAlignLayer(selectedLayer.id, 'center-y')}
                className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
              >
                <AlignCenterVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Flip Horizontal"
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX })
                }
                className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Flip Vertical"
                onClick={() =>
                  onUpdateLayer(selectedLayer.id, { flipY: !selectedLayer.flipY })
                }
                className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
              >
                <FlipVertical2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {selectedLayer.type === 'svg' && (
            <button
              type="button"
              title="Edit SVG Code"
              onClick={() => onOpenEditSvg(selectedLayer.id)}
              className="px-2 py-1 rounded bg-[#1C202B] hover:bg-[#252A38] text-[#38BDF8] text-[11px] font-medium flex items-center gap-1"
            >
              <Code2 className="w-3 h-3" />
              <span>Edit SVG</span>
            </button>
          )}

          <button
            type="button"
            title="Bring Forward"
            onClick={() => onMoveStep(selectedLayer.id, 1)}
            className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Send Backward"
            onClick={() => onMoveStep(selectedLayer.id, -1)}
            className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Duplicate (Ctrl+D)"
            onClick={() => onDuplicate(selectedLayer.id)}
            className="p-1.5 rounded hover:bg-[#1C202B] text-slate-300 hover:text-white"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete (Del)"
            onClick={() => onDelete(selectedLayer.id)}
            className="p-1.5 rounded hover:bg-red-500/20 text-slate-300 hover:text-red-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bottom Zoom Bar */}
      <div className="absolute bottom-3 left-3 z-20 bg-[#151821]/90 backdrop-blur border border-[#2A303E] rounded-lg px-2 py-1 flex items-center gap-1 text-xs text-slate-300 shadow-lg">
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.max(0.2, z - 0.1).toFixed(2)))}
          className="p-1 rounded hover:bg-[#1C202B]"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="px-1.5 font-mono-code text-[11px] hover:text-white"
          title="Reset to 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.min(3, z + 0.1).toFixed(2)))}
          className="p-1 rounded hover:bg-[#1C202B]"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <div className="h-3.5 w-px bg-[#2A303E] mx-0.5" />
        <button
          type="button"
          onClick={fitZoom}
          className="p-1 rounded hover:bg-[#1C202B] flex items-center gap-1 text-[11px]"
          title="Fit Flag to Viewport"
        >
          <Maximize2 className="w-3 h-3" />
          <span>Fit</span>
        </button>
      </div>

      {/* Bottom Right Hint */}
      <div className="absolute bottom-3 right-3 z-10 text-[10px] text-slate-500 bg-[#151821]/70 px-2 py-1 rounded border border-[#2A303E]/60 hidden xl:block">
        Drop .svg or Ctrl+V SVG · Space+Drag to pan · Alt disables snap
      </div>
    </main>
  );
}
