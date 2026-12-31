import { useEffect, useId, useMemo, useState } from 'react';
import type { FlagDocument } from '../types/flag';
import {
  buildAllClipRegionDefs,
  buildCutEffectFilterMarkup,
  getFlagCutPath,
  getFlagDimensions,
  getMaskContentTransform,
} from '../utils/flagGeometry';
import { parseSvgAsMask } from '../utils/svgProcessor';
import { LayerRenderer } from './LayerRenderer';

export interface FlagPreviewOverlayImage {
  href: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FlagPreviewSvgProps {
  doc: FlagDocument;
  className?: string;
  overlayImages?: FlagPreviewOverlayImage[];
}

export function FlagPreviewSvg({
  doc,
  className = 'w-full h-full',
  overlayImages,
}: FlagPreviewSvgProps) {
  const uid = useId().replace(/:/g, '');
  const { width, height } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const cutPath = getFlagCutPath(doc.cut, width, height);

  const activeCustomMask = doc.cut === 'custom-svg' && doc.customMask ? doc.customMask : null;
  const parsedMask = useMemo(() => {
    if (!activeCustomMask) return null;
    const res = parseSvgAsMask(activeCustomMask.rawSvg, `${uid}_mask`, activeCustomMask.viewBox);
    return res.ok ? res : null;
  }, [activeCustomMask, uid]);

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
    cantonDiv && cantonDiv.type === 'division' ? width * cantonDiv.cantonWidth : width * 0.44;
  const cantonH =
    cantonDiv && cantonDiv.type === 'division' ? height * cantonDiv.cantonHeight : height * 0.52;

  const clipRegionDefs = useMemo(
    () => buildAllClipRegionDefs(uid, width, height, cantonW, cantonH),
    [uid, width, height, cantonW, cantonH]
  );

  const filterMarkup = buildCutEffectFilterMarkup(
    `${uid}-cut-fx`,
    doc.cutOutlineColor,
    doc.cutOutlineWidth ?? 0,
    Boolean(doc.cutShadow)
  );
  const maskContentTransform = getMaskContentTransform(activeCustomMask, width, height);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={`${uid}-cut`}>
          <path d={cutPath} />
        </clipPath>
        {parsedMask && (
          <mask
            id={`${uid}-mask`}
            maskUnits="userSpaceOnUse"
            x={0}
            y={0}
            width={width}
            height={height}
            style={{ maskType: 'luminance' }}
          >
            {parsedMask.isLarge ? (
              maskBlobUrl && (
                <image
                  href={maskBlobUrl}
                  x={0}
                  y={0}
                  width={width}
                  height={height}
                  preserveAspectRatio={maskPar}
                />
              )
            ) : (
              <svg
                x={0}
                y={0}
                width={width}
                height={height}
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
      <g filter={filterMarkup ? `url(#${uid}-cut-fx)` : undefined}>
        <g
          clipPath={parsedMask ? undefined : `url(#${uid}-cut)`}
          mask={parsedMask ? `url(#${uid}-mask)` : undefined}
        >
          <g transform={maskContentTransform}>
            {doc.backgroundColor !== 'transparent' && (
              <rect x={0} y={0} width={width} height={height} fill={doc.backgroundColor} />
            )}
            {doc.layers.map((layer) => (
              <LayerRenderer
                key={layer.id}
                layer={layer}
                canvasW={width}
                canvasH={height}
                cut={doc.cut}
                idScope={uid}
              />
            ))}
            {overlayImages?.map((img, i) => {
              const w = img.width * height;
              const h = img.height * height;
              const x = img.x * width - w / 2;
              const y = img.y * height - h / 2;
              return (
                <image
                  key={`${img.href}_${i}`}
                  href={img.href}
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  preserveAspectRatio="xMidYMid meet"
                />
              );
            })}
          </g>
        </g>
      </g>
    </svg>
  );
}
