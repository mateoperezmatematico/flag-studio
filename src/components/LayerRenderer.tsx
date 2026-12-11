import { useMemo } from 'react';
import type { FlagLayer } from '../types/flag';
import { getChargeById } from '../data/charges';
import { applySvgColorMap, parseAndSanitizeSvg } from '../utils/svgProcessor';
import {
  buildDivisionSvg,
  buildShapeSvg,
  buildShieldSvgContent,
  getLayerBox,
  getPositionedTransformString,
} from '../utils/flagGeometry';

interface LayerRendererProps {
  layer: FlagLayer;
  canvasW: number;
  canvasH: number;
  idScope?: string;
  interactive?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>, layer: FlagLayer) => void;
}

export function LayerRenderer({
  layer,
  canvasW,
  canvasH,
  idScope = 'canvas',
  interactive = false,
  onPointerDown,
}: LayerRendererProps) {
  const divisionHtml = useMemo(() => {
    if (layer.type !== 'division') return '';
    return buildDivisionSvg(layer, canvasW, canvasH);
  }, [layer, canvasW, canvasH]);

  const positionedContent = useMemo(() => {
    if (layer.type === 'division') return null;
    const { w, h } = getLayerBox(layer, canvasW, canvasH);

    if (layer.type === 'shape') {
      return {
        kind: 'raw' as const,
        w,
        h,
        markup: buildShapeSvg(layer, w, h),
      };
    }

    if (layer.type === 'charge') {
      const def = getChargeById(layer.chargeId);
      if (!def) return null;
      const markup = def.markup
        .replaceAll('{FILL}', layer.fill)
        .replaceAll('{FILL2}', layer.secondaryFill || '#FFFFFF');
      const wrapped =
        layer.strokeWidth > 0
          ? `<g stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}" stroke-linejoin="round">${markup}</g>`
          : markup;
      return {
        kind: 'nested-svg' as const,
        w,
        h,
        viewBox: '0 0 100 100',
        preserveAspectRatio: 'xMidYMid meet',
        markup: wrapped,
      };
    }

    if (layer.type === 'shield') {
      return {
        kind: 'nested-svg' as const,
        w,
        h,
        viewBox: '0 0 100 120',
        preserveAspectRatio: 'xMidYMid meet',
        markup: buildShieldSvgContent(layer, `${idScope}_${layer.id}`),
      };
    }

    if (layer.type === 'svg') {
      const parsed = parseAndSanitizeSvg(layer.rawSvg, `${idScope}_${layer.id}`, layer.viewBox);
      if (!parsed.ok) return null;
      const recolored = applySvgColorMap(
        parsed.innerMarkup,
        layer.colorMap,
        layer.tintColor,
        layer.useTint
      );
      return {
        kind: 'nested-svg' as const,
        w,
        h,
        viewBox: parsed.viewBox,
        preserveAspectRatio: layer.preserveAspectRatio ? 'xMidYMid meet' : 'none',
        markup: recolored,
      };
    }

    return { kind: 'text' as const, w, h };
  }, [layer, canvasW, canvasH, idScope]);

  if (!layer.visible) return null;

  const groupStyle: React.CSSProperties = {
    opacity: layer.opacity,
    mixBlendMode: layer.blendMode === 'normal' ? undefined : layer.blendMode,
    cursor: interactive && !layer.locked && layer.type !== 'division' ? 'move' : undefined,
  };

  if (layer.type === 'division') {
    return (
      <g
        style={groupStyle}
        clipPath={layer.clipToCanton ? `url(#${idScope}-canton-clip)` : undefined}
        dangerouslySetInnerHTML={{ __html: divisionHtml }}
      />
    );
  }

  const transform = getPositionedTransformString(layer, canvasW, canvasH);
  const { w, h } = getLayerBox(layer, canvasW, canvasH);

  return (
    <g
      style={groupStyle}
      clipPath={layer.clipToCanton ? `url(#${idScope}-canton-clip)` : undefined}
      onPointerDown={interactive && onPointerDown ? (e) => onPointerDown(e, layer) : undefined}
    >
      <g transform={transform}>
        {/* Invisible hit area so thin strokes/text are easy to grab */}
        {interactive && (
          <rect x={0} y={0} width={w} height={h} fill="transparent" pointerEvents="all" />
        )}

        {positionedContent?.kind === 'raw' && (
          <g dangerouslySetInnerHTML={{ __html: positionedContent.markup }} />
        )}

        {positionedContent?.kind === 'nested-svg' && (
          <svg
            x={0}
            y={0}
            width={positionedContent.w}
            height={positionedContent.h}
            viewBox={positionedContent.viewBox}
            preserveAspectRatio={positionedContent.preserveAspectRatio}
            dangerouslySetInnerHTML={{ __html: positionedContent.markup }}
          />
        )}

        {layer.type === 'text' && (() => {
          const strokeProps =
            layer.strokeWidth > 0
              ? {
                  stroke: layer.stroke,
                  strokeWidth: layer.strokeWidth,
                  paintOrder: 'stroke' as const,
                }
              : {};
          if (Math.abs(layer.arcRadius) > 5) {
            const r = Math.abs(layer.arcRadius) * 2.5;
            const sweep = layer.arcRadius > 0 ? 1 : 0;
            const arcId = `${idScope}_arc_${layer.id}`;
            const yBase = layer.arcRadius > 0 ? h * 0.85 : h * 0.2;
            const d = `M 0 ${yBase} A ${r} ${r} 0 0 ${sweep} ${w} ${yBase}`;
            return (
              <>
                <defs>
                  <path id={arcId} d={d} />
                </defs>
                <text
                  fontFamily={`${layer.fontFamily}, serif`}
                  fontSize={layer.fontSize}
                  fontWeight={layer.fontWeight}
                  letterSpacing={layer.letterSpacing}
                  fill={layer.fill}
                  {...strokeProps}
                >
                  <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                    {layer.text}
                  </textPath>
                </text>
              </>
            );
          }
          return (
            <text
              x={w / 2}
              y={h / 2}
              dominantBaseline="central"
              textAnchor="middle"
              fontFamily={`${layer.fontFamily}, serif`}
              fontSize={layer.fontSize}
              fontWeight={layer.fontWeight}
              letterSpacing={layer.letterSpacing}
              fill={layer.fill}
              {...strokeProps}
            >
              {layer.text}
            </text>
          );
        })()}
      </g>
    </g>
  );
}
