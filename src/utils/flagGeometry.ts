import type {
  BaseLayer,
  ClipRegion,
  CustomFlagMask,
  DivisionLayer,
  FlagCut,
  FlagDocument,
  FlagLayer,
  PatternLayer,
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
    case 'double-pennant':
      return [
        `M 0 0`,
        `L ${w.toFixed(2)} ${(h * 0.51372).toFixed(2)}`,
        `L ${(w * 0.36873).toFixed(2)} ${(h * 0.51372).toFixed(2)}`,
        `L ${(w * 0.96151).toFixed(2)} ${h.toFixed(2)}`,
        `L 0 ${h.toFixed(2)} Z`,
      ].join(' ');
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

export function buildDivisionSvg(
  layer: DivisionLayer,
  w: number,
  h: number,
  cut: FlagCut = 'rectangle'
): string {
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

    case 'diagonal-bend':
    case 'diagonal-sinister': {
      const isSinister = layer.kind === 'diagonal-sinister';
      const diag = Math.hypot(w, h);
      // Extend line endpoints well past canvas corners so diagonal strokes never notch
      const ext = 0.25;
      const x1 = isSinister ? -w * ext : -w * ext;
      const y1 = isSinister ? h * (1 + ext) : -h * ext;
      const x2 = isSinister ? w * (1 + ext) : w * (1 + ext);
      const y2 = isSinister ? -h * ext : h * (1 + ext);

      // Unit normal perpendicular to diagonal (for parallel offset bands like Brunei)
      const dx = w;
      const dy = isSinister ? -h : h;
      const nx = -dy / diag;
      const ny = dx / diag;

      const triA = isSinister
        ? `<polygon points="0,0 ${w},0 0,${h}" fill="${c[0] || '#007A33'}" />`
        : `<polygon points="0,0 ${w},0 ${w},${h}" fill="${c[0] || '#007A33'}" />`;
      const triBColor = c[c.length - 1] || '#003087';
      const triB = isSinister
        ? `<polygon points="${w},0 ${w},${h} 0,${h}" fill="${triBColor}" />`
        : `<polygon points="0,0 0,${h} ${w},${h}" fill="${triBColor}" />`;

      // 2 colors: pure diagonal split, no central band
      if (c.length <= 2) {
        return triA + triB;
      }

      // Compute band widths relative to flag minor dimension / perpendicular projection
      const perpSpan = (w * h) / diag;
      const wts =
        layer.weights && layer.weights.length === c.length
          ? layer.weights.map((v) => Math.max(0.1, v))
          : null;
      const totalWt = wts ? wts.reduce((a, b) => a + b, 0) : 0;

      // 3 colors: [top, band, bottom]
      if (c.length === 3) {
        const bandW = wts
          ? Math.max(4, (perpSpan * 2 * wts[1]) / totalWt)
          : Math.max(0.05, Math.min(0.45, layer.crossThickness || 0.2)) * h;
        const fimbW =
          layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
            ? layer.fimbriationWidth! * h
            : 0;
        const fimb =
          fimbW > 0
            ? `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${layer.fimbriationColor}" stroke-width="${(bandW + fimbW * 2).toFixed(2)}" />`
            : '';
        const band = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c[1]}" stroke-width="${bandW.toFixed(2)}" />`;
        return triA + triB + fimb + band;
      }

      // 4 colors (e.g. Brunei twin diagonal stripes): [top, upperStripe, lowerStripe, bottom]
      if (c.length === 4) {
        const bw1 = wts ? Math.max(4, (perpSpan * 2 * wts[1]) / totalWt) : h * 0.1;
        const bw2 = wts ? Math.max(4, (perpSpan * 2 * wts[2]) / totalWt) : h * 0.1;
        const off1 = -bw2 * 0.5;
        const off2 = bw1 * 0.5;
        const s1 = `<line x1="${(x1 + nx * off1).toFixed(1)}" y1="${(y1 + ny * off1).toFixed(1)}" x2="${(x2 + nx * off1).toFixed(1)}" y2="${(y2 + ny * off1).toFixed(1)}" stroke="${c[1]}" stroke-width="${bw1.toFixed(2)}" />`;
        const s2 = `<line x1="${(x1 + nx * off2).toFixed(1)}" y1="${(y1 + ny * off2).toFixed(1)}" x2="${(x2 + nx * off2).toFixed(1)}" y2="${(y2 + ny * off2).toFixed(1)}" stroke="${c[2]}" stroke-width="${bw2.toFixed(2)}" />`;
        return triA + triB + s1 + s2;
      }

      // 5+ colors (e.g. Tanzania, Namibia, DR Congo, Trinidad & Tobago, St Kitts): [top, fimb1, main, fimb2, bot]
      const fimbW1 = wts ? Math.max(2, (perpSpan * 2 * wts[1]) / totalWt) : h * 0.04;
      const mainW = wts ? Math.max(4, (perpSpan * 2 * wts[2]) / totalWt) : h * 0.18;
      const fimbW2 = wts ? Math.max(2, (perpSpan * 2 * wts[3]) / totalWt) : fimbW1;
      const outerW = mainW + fimbW1 + fimbW2;
      const outerStroke = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c[1]}" stroke-width="${outerW.toFixed(2)}" />`;
      const innerShift = (fimbW2 - fimbW1) * 0.5;
      const mainStroke = `<line x1="${(x1 + nx * innerShift).toFixed(1)}" y1="${(y1 + ny * innerShift).toFixed(1)}" x2="${(x2 + nx * innerShift).toFixed(1)}" y2="${(y2 + ny * innerShift).toFixed(1)}" stroke="${c[2]}" stroke-width="${mainW.toFixed(2)}" />`;
      return triA + triB + outerStroke + mainStroke;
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
      const tipX = w * Math.max(0.15, Math.min(1, layer.chevronDepth || 0.45));
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;

      // Render ALL horizontal stripes from c[1..], not just c[1] and c[2]!
      const stripes = c.slice(1);
      let bg = '';
      if (stripes.length === 1 && stripes[0] === 'transparent') {
        bg = '';
      } else if (stripes.length > 0) {
        const wts =
          layer.weights && layer.weights.length === stripes.length
            ? layer.weights.map((v) => Math.max(0.1, v))
            : stripes.map(() => 1);
        const total = wts.reduce((a, b) => a + b, 0);
        let cursor = 0;
        bg = stripes
          .map((color, idx) => {
            const sh = (h * wts[idx]) / total;
            const y = cursor;
            cursor += sh;
            if (!color || color === 'transparent') return '';
            return `<rect x="0" y="${y.toFixed(2)}" width="${w}" height="${(sh + 0.6).toFixed(2)}" fill="${color}" />`;
          })
          .join('');
      }

      // Perpendicular miter offset so fimbriation hugs both slanted edges evenly
      const edgeLen = Math.hypot(tipX, h / 2);
      const miterTip = fimbW > 0 ? tipX + (fimbW * edgeLen) / (h / 2) : tipX;
      const miterY = fimbW > 0 ? (fimbW * edgeLen) / Math.max(1, tipX) : 0;
      const fimb =
        fimbW > 0
          ? `<polygon points="0,${(-miterY).toFixed(2)} ${miterTip.toFixed(2)},${(h / 2).toFixed(2)} 0,${(h + miterY).toFixed(2)}" fill="${layer.fimbriationColor}" />`
          : '';
      const tri =
        c0 === 'transparent'
          ? ''
          : `<polygon points="0,0 ${tipX.toFixed(2)},${(h / 2).toFixed(2)} 0,${h}" fill="${c0}" />`;
      return bg + fimb + tri;
    }

    case 'pall': {
      const tipX = w * Math.max(0.25, Math.min(0.7, layer.chevronDepth || 0.45));
      const thick = Math.max(0.06, Math.min(0.4, layer.crossThickness || 0.2)) * h;
      const fimbW =
        layer.fimbriationColor && (layer.fimbriationWidth || 0) > 0
          ? layer.fimbriationWidth! * h
          : 0;
      const innerFimbColor = c[4];
      const cy = h / 2;
      const bgTop = `<rect x="0" y="0" width="${w}" height="${(cy + 0.5).toFixed(2)}" fill="${c2}" />`;
      const bgBot = `<rect x="0" y="${cy.toFixed(2)}" width="${w}" height="${(cy + 0.5).toFixed(2)}" fill="${c3}" />`;
      const L = Math.hypot(tipX, cy);

      const buildPallYPolygon = (r: number): string => {
        const xTop = Math.min(w, (r * L) / cy);
        const xJoin = Math.min(w, tipX + (r * (L - tipX)) / cy);
        const yTopBar = Math.max(0, cy - r);
        const yBotBar = Math.min(h, cy + r);
        const xInnerTip = tipX - (r * L) / cy;
        const yInnerPad = (r * L) / tipX;
        const pts: Array<[number, number]> = [
          [0, 0],
          [xTop, 0],
          [xJoin, yTopBar],
          [w, yTopBar],
          [w, yBotBar],
          [xJoin, yBotBar],
          [xTop, h],
          [0, h],
        ];
        if (xInnerTip > 0.5 && yInnerPad < cy - 0.5) {
          pts.push([0, h - yInnerPad], [xInnerTip, cy], [0, yInnerPad]);
        }
        return pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
      };

      const buildHoistTriPolygon = (r: number): string | null => {
        const xTip = tipX - (r * L) / cy;
        const yPad = (r * L) / tipX;
        if (xTip <= 0.5 || yPad >= cy - 0.5) return null;
        return `0,${yPad.toFixed(2)} ${xTip.toFixed(2)},${cy.toFixed(2)} 0,${(h - yPad).toFixed(2)}`;
      };

      const rMain = thick / 2;
      const yFimb =
        fimbW > 0
          ? `<polygon points="${buildPallYPolygon(rMain + fimbW)}" fill="${layer.fimbriationColor}" />`
          : '';
      const goldTriPad = innerFimbColor && c0 !== '#000000' ? fimbW : 0;
      const innerTriPts = goldTriPad > 0 ? buildHoistTriPolygon(Math.max(0, rMain - 2)) : null;
      const innerTriFimb = innerTriPts
        ? `<polygon points="${innerTriPts}" fill="${innerFimbColor}" />`
        : '';
      const yMain = `<polygon points="${buildPallYPolygon(rMain)}" fill="${c0}" />`;
      const innerY =
        innerFimbColor && c0 === '#000000'
          ? `<polygon points="${buildPallYPolygon(thick * 0.21)}" fill="${innerFimbColor}" />`
          : '';
      const rHoist =
        goldTriPad > 0
          ? rMain + goldTriPad
          : c1 === c0
            ? Math.max(0, rMain - 1)
            : rMain + fimbW;
      const hoistPts = c1 && c1 !== 'transparent' ? buildHoistTriPolygon(rHoist) : null;
      const hoistTri = hoistPts ? `<polygon points="${hoistPts}" fill="${c1}" />` : '';
      return bgTop + bgBot + yFimb + innerTriFimb + yMain + innerY + hoistTri;
    }

    case 'canton': {
      const cw = w * Math.max(0.05, Math.min(1, layer.cantonWidth || 0.44));
      const ch = h * Math.max(0.05, Math.min(1, layer.cantonHeight || 0.52));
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
      if (cut !== 'rectangle' && cut !== 'custom-svg') {
        const cutD = getFlagCutPath(cut, w, h);
        const frame = `<path d="${cutD}" fill="none" stroke="${c1}" stroke-width="${(bw * 2).toFixed(2)}" stroke-linejoin="miter" stroke-miterlimit="10" />`;
        return inner + frame;
      }
      const frame = `<rect x="${(bw / 2).toFixed(2)}" y="${(bw / 2).toFixed(2)}" width="${Math.max(1, w - bw).toFixed(2)}" height="${Math.max(1, h - bw).toFixed(2)}" fill="none" stroke="${c1}" stroke-width="${bw.toFixed(2)}" />`;
      return inner + frame;
    }

    case 'serrated': {
      // Convention: c[0] = serrated hoist color, c[1] = fly background color
      const teeth = Math.max(3, Math.min(24, Math.round(layer.rayCount || 9)));
      const baseW = w * Math.max(0.08, Math.min(0.65, layer.crossOffset || layer.chevronDepth || 0.28));
      const tipW = baseW + w * Math.max(0.04, Math.min(0.25, layer.crossThickness || 0.1));
      const step = h / teeth;
      const pts: string[] = [`0,0`, `${baseW.toFixed(2)},0`];
      for (let i = 0; i < teeth; i++) {
        pts.push(`${tipW.toFixed(2)},${(i * step + step * 0.5).toFixed(2)}`);
        pts.push(`${baseW.toFixed(2)},${((i + 1) * step).toFixed(2)}`);
      }
      pts.push(`0,${h}`);
      const bg = c1 === 'transparent' ? '' : `<rect x="0" y="0" width="${w}" height="${h}" fill="${c1}" />`;
      return `${bg}<polygon points="${pts.join(' ')}" fill="${c0}" />`;
    }

    case 'wavy-stripes': {
      const count = Math.max(2, c.length);
      const waves = Math.max(1, Math.min(12, Math.round(layer.rayCount || 4)));
      const amp = h * Math.max(0.015, Math.min(0.12, (layer.crossThickness || 0.18) * 0.25));
      const bandH = h / count;
      const halfWave = w / (waves * 2);

      const waveLine = (y: number, dir: 1 | -1) => {
        const segs: string[] = [];
        for (let i = 0; i < waves * 2; i++) {
          const x1 = dir === 1 ? i * halfWave : w - i * halfWave;
          const x2 = dir === 1 ? (i + 1) * halfWave : w - (i + 1) * halfWave;
          const cx = (x1 + x2) / 2;
          const cy = y + (i % 2 === 0 ? -amp : amp) * 1.45;
          segs.push(`Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y.toFixed(2)}`);
        }
        return segs.join(' ');
      };

      return c
        .map((color, idx) => {
          if (color === 'transparent') return '';
          const yTop = idx * bandH;
          const yBot = (idx + 1) * bandH + (idx === count - 1 ? 0 : 0.8);
          const d =
            idx === 0
              ? `M 0 0 H ${w} V ${yBot.toFixed(2)} ${waveLine(yBot, -1)} Z`
              : idx === count - 1
                ? `M 0 ${yTop.toFixed(2)} ${waveLine(yTop, 1)} V ${h} H 0 Z`
                : `M 0 ${yTop.toFixed(2)} ${waveLine(yTop, 1)} V ${yBot.toFixed(2)} ${waveLine(yBot, -1)} Z`;
          return `<path d="${d}" fill="${color}" />`;
        })
        .join('');
    }

    case 'seychelles-rays': {
      const n = Math.max(2, c.length);
      const ptsAt = (t: number): [number, number] => {
        // Walk clockwise along top edge (t: 0..0.5) then down right edge (t: 0.5..1)
        if (t <= 0.5) {
          return [(t / 0.5) * w, 0];
        }
        return [w, ((t - 0.5) / 0.5) * h];
      };
      const cornerIdx = (tStart: number, tEnd: number) =>
        tStart < 0.5 && tEnd > 0.5 ? ` ${w},0` : '';
      return c
        .map((color, idx) => {
          if (color === 'transparent') return '';
          const t0 = idx / n;
          const t1 = (idx + 1) / n;
          const [x0, y0] = ptsAt(t0);
          const [x1, y1] = ptsAt(t1);
          const corner = cornerIdx(t0, t1);
          return `<polygon points="0,${h} ${x0.toFixed(2)},${y0.toFixed(2)}${corner} ${x1.toFixed(2)},${y1.toFixed(2)}" fill="${color}" />`;
        })
        .join('');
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
      const r2 = R * Math.max(0.35, Math.min(1.05, layer.crescentScale || 0.82));
      const dx = R * Math.max(0.05, Math.min(1.4, layer.crescentOffset || 0.25));
      if (dx + r2 <= R) {
        // Inner cutout is completely inside outer circle
        const d = [
          `M ${cx.toFixed(2)} ${(cy - R).toFixed(2)} A ${R.toFixed(2)} ${R.toFixed(2)} 0 1 0 ${cx.toFixed(2)} ${(cy + R).toFixed(2)} A ${R.toFixed(2)} ${R.toFixed(2)} 0 1 0 ${cx.toFixed(2)} ${(cy - R).toFixed(2)} Z`,
          `M ${(cx + dx).toFixed(2)} ${(cy - r2).toFixed(2)} A ${r2.toFixed(2)} ${r2.toFixed(2)} 0 1 1 ${(cx + dx).toFixed(2)} ${(cy + r2).toFixed(2)} A ${r2.toFixed(2)} ${r2.toFixed(2)} 0 1 1 ${(cx + dx).toFixed(2)} ${(cy - r2).toFixed(2)} Z`,
        ].join(' ');
        return `<path d="${d}" fill="${layer.fill}" fill-rule="evenodd" ${strokeAttr} />`;
      }
      if (dx >= R + r2) {
        return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${R.toFixed(2)}" fill="${layer.fill}" ${strokeAttr} />`;
      }
      // Exact circle-circle intersection arc geometry (clean open crescent tips, no D-lobe)
      const a = (R * R - r2 * r2 + dx * dx) / (2 * dx);
      const h = Math.sqrt(Math.max(0, R * R - a * a));
      const ix = cx + a;
      const iy1 = cy - h;
      const iy2 = cy + h;
      const largeArcOuter = a > 0 ? 1 : 0;
      const largeArcInner = a - dx > 0 ? 1 : 0;
      const d = `M ${ix.toFixed(2)} ${iy1.toFixed(2)} A ${R.toFixed(2)} ${R.toFixed(2)} 0 ${largeArcOuter} 0 ${ix.toFixed(2)} ${iy2.toFixed(2)} A ${r2.toFixed(2)} ${r2.toFixed(2)} 0 ${largeArcInner} 1 ${ix.toFixed(2)} ${iy1.toFixed(2)} Z`;
      return `<path d="${d}" fill="${layer.fill}" ${strokeAttr} />`;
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

export function getEffectiveClipRegion(layer: BaseLayer): ClipRegion {
  if (layer.clipRegion && layer.clipRegion !== 'none') return layer.clipRegion;
  if (layer.clipToCanton) return 'canton';
  return 'none';
}

export function buildAllClipRegionDefs(
  idScope: string,
  w: number,
  h: number,
  cantonW: number,
  cantonH: number
): string {
  const hw = (w / 2).toFixed(2);
  const hh = (h / 2).toFixed(2);
  const cw = cantonW.toFixed(2);
  const ch = cantonH.toFixed(2);
  const defs: [Exclude<ClipRegion, 'none'>, string][] = [
    ['canton', `<rect x="0" y="0" width="${cw}" height="${ch}" />`],
    ['left-half', `<rect x="0" y="0" width="${hw}" height="${h}" />`],
    ['right-half', `<rect x="${hw}" y="0" width="${hw}" height="${h}" />`],
    ['top-half', `<rect x="0" y="0" width="${w}" height="${hh}" />`],
    ['bottom-half', `<rect x="0" y="${hh}" width="${w}" height="${hh}" />`],
    ['diag-tl', `<polygon points="0,0 ${w},0 0,${h}" />`],
    ['diag-br', `<polygon points="${w},0 ${w},${h} 0,${h}" />`],
    ['diag-tr', `<polygon points="0,0 ${w},0 ${w},${h}" />`],
    ['diag-bl', `<polygon points="0,0 0,${h} ${w},${h}" />`],
    ['q1', `<rect x="0" y="0" width="${hw}" height="${hh}" />`],
    ['q2', `<rect x="${hw}" y="0" width="${hw}" height="${hh}" />`],
    ['q3', `<rect x="0" y="${hh}" width="${hw}" height="${hh}" />`],
    ['q4', `<rect x="${hw}" y="${hh}" width="${hw}" height="${hh}" />`],
  ];
  return defs
    .map(([id, shape]) => `<clipPath id="${idScope}-clip-${id}">${shape}</clipPath>`)
    .join('');
}

export function buildCutEffectFilterMarkup(
  filterId: string,
  outlineColor?: string,
  outlineWidth = 0,
  shadow = false
): string {
  const ow = Math.max(0, outlineWidth);
  if (ow <= 0 && !shadow) return '';
  const color = outlineColor || '#FFFFFF';

  const parts: string[] = [];
  if (ow > 0) {
    parts.push(
      `<feMorphology in="SourceAlpha" operator="dilate" radius="${ow.toFixed(1)}" result="dilated" />`,
      `<feFlood flood-color="${color}" result="outlineColor" />`,
      `<feComposite in="outlineColor" in2="dilated" operator="in" result="outline" />`
    );
  }
  const baseForShadow = ow > 0 ? 'dilated' : 'SourceAlpha';
  if (shadow) {
    parts.push(
      `<feGaussianBlur in="${baseForShadow}" stdDeviation="7" result="blur" />`,
      `<feOffset in="blur" dx="0" dy="6" result="offsetBlur" />`,
      `<feFlood flood-color="#000000" flood-opacity="0.45" result="shadowColor" />`,
      `<feComposite in="shadowColor" in2="offsetBlur" operator="in" result="shadow" />`
    );
  }
  const mergeNodes: string[] = [];
  if (shadow) mergeNodes.push(`<feMergeNode in="shadow" />`);
  if (ow > 0) mergeNodes.push(`<feMergeNode in="outline" />`);
  mergeNodes.push(`<feMergeNode in="SourceGraphic" />`);
  parts.push(`<feMerge>${mergeNodes.join('')}</feMerge>`);

  return `<filter id="${filterId}" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">${parts.join('')}</filter>`;
}

export function getMaskContentTransform(
  mask: CustomFlagMask | null | undefined,
  canvasW: number,
  canvasH: number
): string | undefined {
  if (!mask) return undefined;
  const ox = (mask.offsetX ?? 0) * canvasW;
  const oy = (mask.offsetY ?? 0) * canvasH;
  const z = mask.zoom ?? 1;
  if (Math.abs(ox) < 0.01 && Math.abs(oy) < 0.01 && Math.abs(z - 1) < 0.001) {
    return undefined;
  }
  const cx = canvasW / 2;
  const cy = canvasH / 2;
  return `translate(${(cx + ox).toFixed(2)}, ${(cy + oy).toFixed(2)}) scale(${z.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
}

export function buildPatternSvg(layer: PatternLayer, boxW: number, boxH: number): string {
  const def = getChargeById(layer.chargeId);
  if (!def) return '';
  const unitMarkup = def.markup
    .replaceAll('{FILL}', layer.fill)
    .replaceAll('{FILL2}', layer.stroke || '#FFFFFF');
  const wrappedUnit =
    layer.strokeWidth > 0
      ? `<g stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}" stroke-linejoin="round">${unitMarkup}</g>`
      : unitMarkup;

  const items: string[] = [];

  if (layer.patternKind === 'star-circle') {
    const count = Math.max(2, Math.min(36, Math.round(layer.count || 12)));
    const scaleFrac = Math.max(0.04, Math.min(0.45, layer.itemScale || 0.16));
    const itemSize = Math.min(boxW, boxH) * scaleFrac;
    const rx = Math.max(4, boxW / 2 - itemSize / 2);
    const ry = Math.max(4, boxH / 2 - itemSize / 2);
    for (let i = 0; i < count; i++) {
      const deg = (i * 360) / count - 90;
      const rad = (deg * Math.PI) / 180;
      const cx = boxW / 2 + rx * Math.cos(rad);
      const cy = boxH / 2 + ry * Math.sin(rad);
      const rot = layer.rotateOutward ? deg + 90 : 0;
      items.push(
        `<g transform="translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${rot.toFixed(2)}) translate(${(-itemSize / 2).toFixed(2)}, ${(-itemSize / 2).toFixed(2)})"><svg width="${itemSize.toFixed(2)}" height="${itemSize.toFixed(2)}" viewBox="0 0 100 100">${wrappedUnit}</svg></g>`
      );
    }
  } else {
    const rows = Math.max(1, Math.min(12, Math.round(layer.rows || 5)));
    const cols = Math.max(1, Math.min(16, Math.round(layer.cols || 6)));
    const cellW = boxW / cols;
    const cellH = boxH / rows;
    const scaleFrac = Math.max(0.15, Math.min(1.1, layer.itemScale || 0.62));
    const itemSize = Math.min(cellW, cellH) * scaleFrac;
    const useStagger = layer.staggered || layer.patternKind === 'seme';

    for (let r = 0; r < rows; r++) {
      const isOdd = r % 2 === 1;
      const actualCols = useStagger && isOdd ? Math.max(1, cols - 1) : cols;
      const offsetX = useStagger && isOdd ? cellW * 0.5 : 0;
      for (let c = 0; c < actualCols; c++) {
        const cx = offsetX + (c + 0.5) * cellW;
        const cy = (r + 0.5) * cellH;
        items.push(
          `<svg x="${(cx - itemSize / 2).toFixed(2)}" y="${(cy - itemSize / 2).toFixed(2)}" width="${itemSize.toFixed(2)}" height="${itemSize.toFixed(2)}" viewBox="0 0 100 100">${wrappedUnit}</svg>`
        );
      }
    }
  }

  return items.join('');
}
