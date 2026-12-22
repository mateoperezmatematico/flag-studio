import type {
  DivisionLayer,
  FlagCut,
  FlagDocument,
  FlagLayer,
  PositionedLayer,
  ShapeLayer,
  ShieldLayer,
} from '../types/flag';
import { buildShieldDivisionMarkup, getShieldPath } from '../data/shields';
import { getChargeById } from '../data/charges';

export const CANVAS_BASE_HEIGHT = 600;

export function getCanvasSize(doc: Pick<FlagDocument, 'ratioW' | 'ratioH'>): { width: number; height: number } {
  const safeW = Math.max(0.2, doc.ratioW || 2);
  const safeH = Math.max(0.2, doc.ratioH || 3);
  const width = Math.round(CANVAS_BASE_HEIGHT * (safeH / safeW));
  return { width, height: CANVAS_BASE_HEIGHT };
}

/**
 * Note on ratioW : ratioH convention in vexillology:
 * Standard vexillology writes hoist:fly as 2:3 (height:width = 2:3, so width = height * 3 / 2).
 */
export function getFlagDimensions(ratioW: number, ratioH: number): { width: number; height: number } {
  const h = CANVAS_BASE_HEIGHT;
  const safeHoist = Math.max(0.2, ratioW || 2);
  const safeFly = Math.max(0.2, ratioH || 3);
  const w = Math.max(120, Math.min(3000, Math.round(h * (safeFly / safeHoist))));
  return { width: w, height: h };
}

export function getCircleIconBounds(w: number, h: number): {
  cx: number;
  cy: number;
  r: number;
  minX: number;
  minY: number;
  size: number;
} {
  const r = Math.min(w, h) / 2;
  const cx = w / 2;
  const cy = h / 2;
  return { cx, cy, r, minX: cx - r, minY: cy - r, size: r * 2 };
}

export function getFlagCutPath(cut: FlagCut, w: number, h: number): string {
  switch (cut) {
    case 'circle': {
      const { cx, cy, r } = getCircleIconBounds(w, h);
      return `M ${cx.toFixed(2)} ${(cy - r).toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${cx.toFixed(2)} ${(cy + r).toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${cx.toFixed(2)} ${(cy - r).toFixed(2)} Z`;
    }
    case 'swallowtail':
      return `M 0 0 L ${w} 0 L ${(w * 0.68).toFixed(2)} ${(h * 0.5).toFixed(2)} L ${w} ${h} L 0 ${h} Z`;
    case 'swallowtail-tongue':
      return [
        `M 0 0 L ${w} 0`,
        `L ${(w * 0.72).toFixed(2)} ${(h * 0.36).toFixed(2)}`,
        `L ${w} ${(h * 0.5).toFixed(2)}`,
        `L ${(w * 0.72).toFixed(2)} ${(h * 0.64).toFixed(2)}`,
        `L ${w} ${h}`,
        `L 0 ${h} Z`,
      ].join(' ');
    case 'pennant':
      return `M 0 0 L ${w} ${(h * 0.5).toFixed(2)} L 0 ${h} Z`;
    case 'burgee':
      return `M 0 0 L ${w} ${(h * 0.18).toFixed(2)} L ${(w * 0.68).toFixed(2)} ${(h * 0.5).toFixed(2)} L ${w} ${(h * 0.82).toFixed(2)} L 0 ${h} Z`;
    case 'guidon':
      return [
        `M 0 0 L ${(w * 0.84).toFixed(2)} 0`,
        `Q ${w} 0 ${w} ${(h * 0.25).toFixed(2)}`,
        `L ${(w * 0.72).toFixed(2)} ${(h * 0.5).toFixed(2)}`,
        `L ${w} ${(h * 0.75).toFixed(2)}`,
        `Q ${w} ${h} ${(w * 0.84).toFixed(2)} ${h}`,
        `L 0 ${h} Z`,
      ].join(' ');
    case 'gonfalon':
      return [
        `M 0 0 L ${w} 0 L ${w} ${(h * 0.82).toFixed(2)}`,
        `L ${(w * 0.83).toFixed(2)} ${h}`,
        `L ${(w * 0.66).toFixed(2)} ${(h * 0.82).toFixed(2)}`,
        `L ${(w * 0.5).toFixed(2)} ${h}`,
        `L ${(w * 0.34).toFixed(2)} ${(h * 0.82).toFixed(2)}`,
        `L ${(w * 0.17).toFixed(2)} ${h}`,
        `L 0 ${(h * 0.82).toFixed(2)} Z`,
      ].join(' ');
    case 'rectangle':
    default:
      return `M 0 0 H ${w} V ${h} H 0 Z`;
  }
}

export function buildDivisionSvg(layer: DivisionLayer, w: number, h: number): string {
  const c = layer.colors.length ? layer.colors : ['#003580', '#FFFFFF', '#C8102E'];
  const c0 = c[0] || '#003580';
  const c1 = c[1] || '#FFFFFF';
  const c2 = c[2] || '#C8102E';
  const c3 = c[3] || c0;

  switch (layer.kind) {
    case 'solid':
      return c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;

    case 'horizontal-stripes': {
      const weights =
        layer.weights && layer.weights.length === c.length
          ? layer.weights
          : c.map(() => 1);
      const total = weights.reduce((a, b) => a + Math.max(0.1, b), 0);
      let cursor = 0;
      return c
        .map((color, idx) => {
          const sh = (h * Math.max(0.1, weights[idx])) / total;
          const y = cursor;
          cursor += sh;
          if (color === 'transparent') return '';
          return `<rect x="0" y="${y.toFixed(2)}" width="${w}" height="${(sh + 0.6).toFixed(2)}" fill="${color}" />`;
        })
        .join('');
    }

    case 'vertical-stripes': {
      const weights =
        layer.weights && layer.weights.length === c.length
          ? layer.weights
          : c.map(() => 1);
      const total = weights.reduce((a, b) => a + Math.max(0.1, b), 0);
      let cursor = 0;
      return c
        .map((color, idx) => {
          const sw = (w * Math.max(0.1, weights[idx])) / total;
          const x = cursor;
          cursor += sw;
          if (color === 'transparent') return '';
          return `<rect x="${x.toFixed(2)}" y="0" width="${(sw + 0.6).toFixed(2)}" height="${h}" fill="${color}" />`;
        })
        .join('');
    }

    case 'nordic-cross':
    case 'symmetric-cross': {
      const thick = Math.max(0.04, Math.min(0.5, layer.crossThickness || 0.18)) * h;
      const offsetX =
        layer.kind === 'symmetric-cross'
          ? w * 0.5
          : w * Math.max(0.15, Math.min(0.6, layer.crossOffset || 0.36));
      const offsetY = h * 0.5;
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;

      const bg = c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;
      const fimb =
        fimbW > 0
          ? `<rect x="0" y="${(offsetY - thick / 2 - fimbW).toFixed(2)}" width="${w}" height="${(thick + fimbW * 2).toFixed(2)}" fill="${layer.fimbriationColor}" />` +
            `<rect x="${(offsetX - thick / 2 - fimbW).toFixed(2)}" y="0" width="${(thick + fimbW * 2).toFixed(2)}" height="${h}" fill="${layer.fimbriationColor}" />`
          : '';
      const cross =
        `<rect x="0" y="${(offsetY - thick / 2).toFixed(2)}" width="${w}" height="${thick.toFixed(2)}" fill="${c1}" />` +
        `<rect x="${(offsetX - thick / 2).toFixed(2)}" y="0" width="${thick.toFixed(2)}" height="${h}" fill="${c1}" />`;
      return bg + fimb + cross;
    }

    case 'saltire': {
      const diagLen = Math.hypot(w, h);
      const thick = Math.max(0.04, Math.min(0.45, layer.crossThickness || 0.18)) * h;
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;
      const bg = c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;
      const fimb =
        fimbW > 0 && diagLen > 0
          ? `<line x1="0" y1="0" x2="${w}" y2="${h}" stroke="${layer.fimbriationColor}" stroke-width="${(thick + fimbW * 2).toFixed(2)}" />` +
            `<line x1="${w}" y1="0" x2="0" y2="${h}" stroke="${layer.fimbriationColor}" stroke-width="${(thick + fimbW * 2).toFixed(2)}" />`
          : '';
      const lines =
        `<line x1="0" y1="0" x2="${w}" y2="${h}" stroke="${c1}" stroke-width="${thick.toFixed(2)}" />` +
        `<line x1="${w}" y1="0" x2="0" y2="${h}" stroke="${c1}" stroke-width="${thick.toFixed(2)}" />`;
      return bg + fimb + lines;
    }

    case 'diagonal-bend': {
      const band = Math.max(0.05, Math.min(0.45, layer.crossThickness || 0.2)) * h;
      return [
        `<polygon points="0,0 ${w},0 ${w},${h}" fill="${c0}" />`,
        `<polygon points="0,0 0,${h} ${w},${h}" fill="${c2}" />`,
        `<line x1="0" y1="0" x2="${w}" y2="${h}" stroke="${c1}" stroke-width="${band.toFixed(2)}" />`,
      ].join('');
    }

    case 'diagonal-sinister': {
      const band = Math.max(0.05, Math.min(0.45, layer.crossThickness || 0.2)) * h;
      return [
        `<polygon points="0,0 ${w},0 0,${h}" fill="${c0}" />`,
        `<polygon points="${w},0 ${w},${h} 0,${h}" fill="${c2}" />`,
        `<line x1="0" y1="${h}" x2="${w}" y2="0" stroke="${c1}" stroke-width="${band.toFixed(2)}" />`,
      ].join('');
    }

    case 'quarterly':
      return [
        `<rect x="0" y="0" width="${(w / 2 + 0.5).toFixed(2)}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c0}" />`,
        `<rect x="${(w / 2).toFixed(2)}" y="0" width="${(w / 2 + 0.5).toFixed(2)}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c1}" />`,
        `<rect x="0" y="${(h / 2).toFixed(2)}" width="${(w / 2 + 0.5).toFixed(2)}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c2}" />`,
        `<rect x="${(w / 2).toFixed(2)}" y="${(h / 2).toFixed(2)}" width="${(w / 2 + 0.5).toFixed(2)}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c3}" />`,
      ].join('');

    case 'per-saltire': {
      const cx = (w / 2).toFixed(2);
      const cy = (h / 2).toFixed(2);
      return [
        `<polygon points="0,0 ${w},0 ${cx},${cy}" fill="${c0}" />`,
        `<polygon points="${w},0 ${w},${h} ${cx},${cy}" fill="${c1}" />`,
        `<polygon points="0,${h} ${w},${h} ${cx},${cy}" fill="${c2}" />`,
        `<polygon points="0,0 0,${h} ${cx},${cy}" fill="${c3}" />`,
      ].join('');
    }

    case 'chevron': {
      const tipX = w * Math.max(0.15, Math.min(0.85, layer.chevronDepth || 0.45));
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;
      const top = `<rect x="0" y="0" width="${w}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c1}" />`;
      const bot = `<rect x="0" y="${(h / 2).toFixed(2)}" width="${w}" height="${(h / 2 + 0.5).toFixed(2)}" fill="${c2}" />`;
      const fimb =
        fimbW > 0
          ? `<polygon points="0,0 ${(tipX + fimbW).toFixed(2)},${(h / 2).toFixed(2)} 0,${h}" fill="${layer.fimbriationColor}" />`
          : '';
      const tri = `<polygon points="0,0 ${tipX.toFixed(2)},${(h / 2).toFixed(2)} 0,${h}" fill="${c0}" />`;
      return top + bot + fimb + tri;
    }

    case 'pall': {
      const tipX = w * Math.max(0.25, Math.min(0.7, layer.chevronDepth || 0.45));
      const thick = Math.max(0.06, Math.min(0.4, layer.crossThickness || 0.2)) * h;
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;
      const cy = h / 2;
      const bgTop = `<rect x="0" y="0" width="${w}" height="${(cy + 0.5).toFixed(2)}" fill="${c2}" />`;
      const bgBot = `<rect x="0" y="${cy.toFixed(2)}" width="${w}" height="${(cy + 0.5).toFixed(2)}" fill="${c3}" />`;
      const yPath = `M 0 0 L ${tipX.toFixed(2)} ${cy.toFixed(2)} L ${w} ${cy.toFixed(2)} M 0 ${h} L ${tipX.toFixed(2)} ${cy.toFixed(2)}`;
      const yFimb =
        fimbW > 0
          ? `<path d="${yPath}" fill="none" stroke="${layer.fimbriationColor}" stroke-width="${(thick + fimbW * 2).toFixed(2)}" stroke-linecap="square" />`
          : '';
      const yMain = `<path d="${yPath}" fill="none" stroke="${c0}" stroke-width="${thick.toFixed(2)}" stroke-linecap="square" />`;
      const innerTip = Math.max(20, tipX - thick * 0.72);
      const innerPad = thick * 0.48;
      const hoistTri = `<polygon points="0,${innerPad.toFixed(2)} ${innerTip.toFixed(2)},${cy.toFixed(2)} 0,${(h - innerPad).toFixed(2)}" fill="${c1}" />`;
      return bgTop + bgBot + yFimb + yMain + hoistTri;
    }

    case 'canton': {
      const cw = w * Math.max(0.15, Math.min(0.75, layer.cantonWidth || 0.44));
      const ch = h * Math.max(0.15, Math.min(0.75, layer.cantonHeight || 0.52));
      const bg = c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;
      return `${bg}<rect x="0" y="0" width="${cw.toFixed(2)}" height="${ch.toFixed(2)}" fill="${c1}" />`;
    }

    case 'rays': {
      const count = Math.max(4, Math.min(36, Math.round(layer.rayCount || 16)));
      const cx = w * Math.max(0, Math.min(1, layer.rayCenterX ?? 0.5));
      const cy = h * Math.max(0, Math.min(1, layer.rayCenterY ?? 0.5));
      const R = Math.hypot(w, h) * 1.3;
      const bg = c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;
      const step = (Math.PI * 2) / (count * 2);
      const wedges = Array.from({ length: count }, (_, i) => {
        const a1 = i * 2 * step;
        const a2 = a1 + step;
        const x1 = cx + R * Math.cos(a1);
        const y1 = cy + R * Math.sin(a1);
        const x2 = cx + R * Math.cos(a2);
        const y2 = cy + R * Math.sin(a2);
        return `<polygon points="${cx.toFixed(2)},${cy.toFixed(2)} ${x1.toFixed(2)},${y1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)}" fill="${c1}" />`;
      }).join('');
      return bg + wedges;
    }

    case 'border': {
      const bw = h * Math.max(0.02, Math.min(0.25, layer.borderWidth || 0.08));
      const inner = c0 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c0}" />`;
      const frame = `<rect x="${(bw / 2).toFixed(2)}" y="${(bw / 2).toFixed(2)}" width="${Math.max(1, w - bw).toFixed(2)}" height="${Math.max(1, h - bw).toFixed(2)}" fill="none" stroke="${c1}" stroke-width="${bw.toFixed(2)}" />`;
      return inner + frame;
    }

    default:
      return '';
  }
}

export function buildStarPolygonPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  points: number,
  innerRatio: number
): string {
  const n = Math.max(3, Math.min(24, Math.round(points)));
  const ratio = Math.max(0.15, Math.min(0.95, innerRatio));
  const coords: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const isOuter = i % 2 === 0;
    const radX = isOuter ? rx : rx * ratio;
    const radY = isOuter ? ry : ry * ratio;
    const angle = ((-90 + (i * 180) / n) * Math.PI) / 180;
    coords.push(`${(cx + radX * Math.cos(angle)).toFixed(2)},${(cy + radY * Math.sin(angle)).toFixed(2)}`);
  }
  return coords.join(' ');
}

export function buildRegularPolygonPoints(cx: number, cy: number, rx: number, ry: number, sides: number): string {
  const n = Math.max(3, Math.min(24, Math.round(sides)));
  const coords: string[] = [];
  for (let i = 0; i < n; i++) {
    const angle = ((-90 + (i * 360) / n) * Math.PI) / 180;
    coords.push(`${(cx + rx * Math.cos(angle)).toFixed(2)},${(cy + ry * Math.sin(angle)).toFixed(2)}`);
  }
  return coords.join(' ');
}

export function buildShapeSvg(layer: ShapeLayer, boxW: number, boxH: number): string {
  const strokeAttr =
    layer.strokeWidth > 0
      ? `stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}" stroke-linejoin="round"`
      : '';
  const cx = boxW / 2;
  const cy = boxH / 2;
  const rx = Math.max(1, boxW / 2 - layer.strokeWidth);
  const ry = Math.max(1, boxH / 2 - layer.strokeWidth);

  switch (layer.shape) {
    case 'rect':
      return `<rect x="${layer.strokeWidth / 2}" y="${layer.strokeWidth / 2}" width="${Math.max(2, boxW - layer.strokeWidth).toFixed(2)}" height="${Math.max(2, boxH - layer.strokeWidth).toFixed(2)}" rx="${layer.cornerRadius}" fill="${layer.fill}" ${strokeAttr} />`;
    case 'circle': {
      const r = Math.min(rx, ry);
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${layer.fill}" ${strokeAttr} />`;
    }
    case 'ellipse':
      return `<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="${layer.fill}" ${strokeAttr} />`;
    case 'star': {
      const pts = buildStarPolygonPoints(cx, cy, rx, ry, layer.points, layer.innerRadius);
      return `<polygon points="${pts}" fill="${layer.fill}" ${strokeAttr} />`;
    }
    case 'polygon': {
      const pts = buildRegularPolygonPoints(cx, cy, rx, ry, layer.points);
      return `<polygon points="${pts}" fill="${layer.fill}" ${strokeAttr} />`;
    }
    case 'ring': {
      const outerR = Math.min(rx, ry);
      const innerR = outerR * Math.max(0.2, Math.min(0.9, layer.innerRadius || 0.65));
      const d = [
        `M ${cx} ${cy - outerR} A ${outerR} ${outerR} 0 1 0 ${cx} ${cy + outerR} A ${outerR} ${outerR} 0 1 0 ${cx} ${cy - outerR} Z`,
        `M ${cx} ${cy - innerR} A ${innerR} ${innerR} 0 1 1 ${cx} ${cy + innerR} A ${innerR} ${innerR} 0 1 1 ${cx} ${cy - innerR} Z`,
      ].join(' ');
      return `<path d="${d}" fill="${layer.fill}" fill-rule="evenodd" ${strokeAttr} />`;
    }
    case 'crescent': {
      const R = Math.min(rx, ry);
      const r2 = R * Math.max(0.45, Math.min(1.05, layer.crescentScale || 0.82));
      const dx = R * Math.max(0.05, Math.min(0.8, layer.crescentOffset || 0.25));
      const d = [
        `M ${cx} ${cy - R} A ${R} ${R} 0 1 0 ${cx} ${cy + R} A ${R} ${R} 0 1 0 ${cx} ${cy - R} Z`,
        `M ${cx + dx} ${cy - r2} A ${r2} ${r2} 0 1 1 ${cx + dx} ${cy + r2} A ${r2} ${r2} 0 1 1 ${cx + dx} ${cy - r2} Z`,
      ].join(' ');
      return `<path d="${d}" fill="${layer.fill}" fill-rule="evenodd" ${strokeAttr} />`;
    }
    default:
      return '';
  }
}

export function buildShieldSvgContent(layer: ShieldLayer, uniquePrefix: string): string {
  const path = getShieldPath(layer.shieldStyle);
  const clipId = `${uniquePrefix}_shield_clip`;
  const divisionMarkup = buildShieldDivisionMarkup(layer.division, layer.colors, layer.stripeCount);

  let innerChargeMarkup = '';
  if (layer.innerChargeId) {
    const ch = getChargeById(layer.innerChargeId);
    if (ch) {
      const scale = Math.max(0.2, Math.min(0.85, layer.innerChargeScale ?? 0.52));
      const fill = layer.innerChargeColor || '#FFFFFF';
      const raw = ch.markup.replaceAll('{FILL}', fill).replaceAll('{FILL2}', layer.borderColor || '#FACC15');
      const size = 100 * scale;
      const offsetX = 50 - size / 2;
      const offsetY = 54 - size / 2;
      innerChargeMarkup = `<svg x="${offsetX.toFixed(2)}" y="${offsetY.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" viewBox="0 0 100 100">${raw}</svg>`;
    }
  }

  const border =
    layer.borderWidth > 0
      ? `<path d="${path}" fill="none" stroke="${layer.borderColor}" stroke-width="${layer.borderWidth}" stroke-linejoin="round" />`
      : '';

  return `<defs><clipPath id="${clipId}"><path d="${path}" /></clipPath></defs><g clip-path="url(#${clipId})">${divisionMarkup}${innerChargeMarkup}</g>${border}`;
}

export function getLayerBox(
  layer: PositionedLayer,
  canvasW: number,
  canvasH: number
): { cx: number; cy: number; w: number; h: number } {
  return {
    cx: layer.x * canvasW,
    cy: layer.y * canvasH,
    w: Math.max(12, layer.width * canvasH),
    h: Math.max(12, layer.height * canvasH),
  };
}

/**
 * Axis-aligned bounding box dimensions (effW, effH) after applying layer rotation.
 */
export function getRotatedLayerBounds(
  layer: PositionedLayer,
  canvasW: number,
  canvasH: number
): { cx: number; cy: number; w: number; h: number; effW: number; effH: number } {
  const { cx, cy, w, h } = getLayerBox(layer, canvasW, canvasH);
  const rad = ((layer.rotation || 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(rad));
  const s = Math.abs(Math.sin(rad));
  const effW = w * c + h * s;
  const effH = w * s + h * c;
  return { cx, cy, w, h, effW, effH };
}

/**
 * Converts normalized center coordinates (layer.x, layer.y) to edge-to-edge
 * percentages where 0% = flush start edge (left/top) and 100% = flush end edge (right/bottom).
 */
export function layerCenterToEdgePercent(
  layer: PositionedLayer,
  canvasW: number,
  canvasH: number
): { xPct: number; yPct: number } {
  const { cx, cy, effW, effH } = getRotatedLayerBounds(layer, canvasW, canvasH);
  const spanX = canvasW - effW;
  const spanY = canvasH - effH;
  const xPct = Math.abs(spanX) >= 1 ? ((cx - effW / 2) / spanX) * 100 : (cx / canvasW) * 100;
  const yPct = Math.abs(spanY) >= 1 ? ((cy - effH / 2) / spanY) * 100 : (cy / canvasH) * 100;
  return {
    xPct: Number(xPct.toFixed(1)),
    yPct: Number(yPct.toFixed(1)),
  };
}

/**
 * Inverse of layerCenterToEdgePercent: converts edge-to-edge 0..100% values
 * back to normalized center coordinates (layer.x, layer.y).
 */
export function edgePercentToLayerCenter(
  layer: PositionedLayer,
  canvasW: number,
  canvasH: number,
  patch: { xPct?: number; yPct?: number }
): { x?: number; y?: number } {
  const { effW, effH } = getRotatedLayerBounds(layer, canvasW, canvasH);
  const out: { x?: number; y?: number } = {};
  if (patch.xPct !== undefined) {
    const spanX = canvasW - effW;
    const cx =
      Math.abs(spanX) >= 1
        ? effW / 2 + (patch.xPct / 100) * spanX
        : (patch.xPct / 100) * canvasW;
    out.x = Number((cx / canvasW).toFixed(6));
  }
  if (patch.yPct !== undefined) {
    const spanY = canvasH - effH;
    const cy =
      Math.abs(spanY) >= 1
        ? effH / 2 + (patch.yPct / 100) * spanY
        : (patch.yPct / 100) * canvasH;
    out.y = Number((cy / canvasH).toFixed(6));
  }
  return out;
}

export function getPositionedTransformString(layer: PositionedLayer, canvasW: number, canvasH: number): string {
  const { cx, cy, w, h } = getLayerBox(layer, canvasW, canvasH);
  const sx = layer.flipX ? -1 : 1;
  const sy = layer.flipY ? -1 : 1;
  return `translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${layer.rotation.toFixed(2)}) scale(${sx}, ${sy}) translate(${(-w / 2).toFixed(2)}, ${(-h / 2).toFixed(2)})`;
}

export function isPositionedLayer(layer: FlagLayer): layer is PositionedLayer {
  return layer.type !== 'division';
}
