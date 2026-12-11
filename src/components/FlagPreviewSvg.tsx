import { useId } from 'react';
import type { FlagDocument } from '../types/flag';
import { getFlagCutPath, getFlagDimensions } from '../utils/flagGeometry';
import { LayerRenderer } from './LayerRenderer';

interface FlagPreviewSvgProps {
  doc: FlagDocument;
  className?: string;
}

export function FlagPreviewSvg({ doc, className = 'w-full h-full' }: FlagPreviewSvgProps) {
  const uid = useId().replace(/:/g, '');
  const { width, height } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const cutPath = getFlagCutPath(doc.cut, width, height);

  const cantonDiv = doc.layers.find((l) => l.type === 'division' && l.kind === 'canton');
  const cantonW =
    cantonDiv && cantonDiv.type === 'division' ? width * cantonDiv.cantonWidth : width * 0.44;
  const cantonH =
    cantonDiv && cantonDiv.type === 'division' ? height * cantonDiv.cantonHeight : height * 0.52;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={`${uid}-cut`}>
          <path d={cutPath} />
        </clipPath>
        <clipPath id={`${uid}-canton-clip`}>
          <rect x={0} y={0} width={cantonW} height={cantonH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-cut)`}>
        <rect x={0} y={0} width={width} height={height} fill={doc.backgroundColor} />
        {doc.layers.map((layer) => (
          <LayerRenderer
            key={layer.id}
            layer={layer}
            canvasW={width}
            canvasH={height}
            idScope={uid}
          />
        ))}
      </g>
    </svg>
  );
}
