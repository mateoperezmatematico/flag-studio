import type {
  ChargeLayer,
  DivisionKind,
  DivisionLayer,
  FlagCut,
  FlagLayer,
  FlagPreset,
  PatternLayer,
  PresetCategory,
  PresetWikimediaEmblem,
  ShapeLayer,
  ShieldLayer,
  SvgLayer,
  TextLayer,
} from '../../types/flag';

function baseDiv(
  id: string,
  name: string,
  kind: DivisionKind,
  colors: string[],
  extra?: Partial<DivisionLayer>
): DivisionLayer {
  return {
    id,
    name,
    type: 'division',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    kind,
    colors,
    crossThickness: 0.18,
    crossOffset: 0.36,
    cantonWidth: 0.44,
    cantonHeight: 0.52,
    chevronDepth: 0.42,
    rayCount: 16,
    rayCenterX: 0.4,
    rayCenterY: 0.5,
    borderWidth: 0.08,
    ...extra,
  };
}

export const solid = (id: string, color: string, name = 'Field'): DivisionLayer =>
  baseDiv(id, name, 'solid', [color]);

export const hStripes = (
  id: string,
  colors: string[],
  weights?: number[],
  name = 'Horizontal Stripes'
): DivisionLayer => baseDiv(id, name, 'horizontal-stripes', colors, weights ? { weights } : undefined);

export const vStripes = (
  id: string,
  colors: string[],
  weights?: number[],
  name = 'Vertical Stripes'
): DivisionLayer => baseDiv(id, name, 'vertical-stripes', colors, weights ? { weights } : undefined);

export const nordic = (
  id: string,
  bg: string,
  cross: string,
  fimbColor?: string,
  fimbWidth = 0.055,
  crossThickness = 0.18,
  crossOffset = 0.36,
  name = 'Nordic Cross'
): DivisionLayer =>
  baseDiv(id, name, 'nordic-cross', [bg, cross], {
    crossThickness,
    crossOffset,
    fimbriationColor: fimbColor,
    fimbriationWidth: fimbColor ? fimbWidth : undefined,
  });

export const sCross = (
  id: string,
  bg: string,
  cross: string,
  fimbColor?: string,
  fimbWidth = 0.055,
  crossThickness = 0.2,
  name = 'Cross'
): DivisionLayer =>
  baseDiv(id, name, 'symmetric-cross', [bg, cross], {
    crossThickness,
    fimbriationColor: fimbColor,
    fimbriationWidth: fimbColor ? fimbWidth : undefined,
  });

export const saltire = (
  id: string,
  bg: string,
  cross: string,
  fimbColor?: string,
  fimbWidth = 0.045,
  crossThickness = 0.18,
  name = 'Saltire'
): DivisionLayer =>
  baseDiv(id, name, 'saltire', [bg, cross], {
    crossThickness,
    fimbriationColor: fimbColor,
    fimbriationWidth: fimbColor ? fimbWidth : undefined,
  });

export const bend = (
  id: string,
  colors: string[],
  weights?: number[],
  name = 'Diagonal Bend'
): DivisionLayer => baseDiv(id, name, 'diagonal-bend', colors, weights ? { weights } : undefined);

export const sinister = (
  id: string,
  colors: string[],
  weights?: number[],
  name = 'Bend Sinister'
): DivisionLayer => baseDiv(id, name, 'diagonal-sinister', colors, weights ? { weights } : undefined);

export const quarterly = (
  id: string,
  colors: [string, string, string, string],
  name = 'Quarterly Field'
): DivisionLayer => baseDiv(id, name, 'quarterly', colors);

export const perSaltire = (
  id: string,
  colors: [string, string, string, string],
  name = 'Per Saltire'
): DivisionLayer => baseDiv(id, name, 'per-saltire', colors);

export const chevron = (
  id: string,
  colors: string[],
  chevronDepth = 0.45,
  name = 'Hoist Triangle',
  extra?: Partial<DivisionLayer>
): DivisionLayer => baseDiv(id, name, 'chevron', colors, { chevronDepth, ...extra });

export const pall = (
  id: string,
  colors: string[],
  fimbColor?: string,
  fimbWidth = 0.055,
  crossThickness = 0.18,
  chevronDepth = 0.44,
  name = 'Pall'
): DivisionLayer =>
  baseDiv(id, name, 'pall', colors, {
    crossThickness,
    chevronDepth,
    fimbriationColor: fimbColor,
    fimbriationWidth: fimbColor ? fimbWidth : undefined,
  });

export const cantonDiv = (
  id: string,
  cantonColor: string,
  cantonWidth = 0.5,
  cantonHeight = 0.5,
  name = 'Canton'
): DivisionLayer =>
  baseDiv(id, name, 'canton', ['transparent', cantonColor], {
    cantonWidth,
    cantonHeight,
  });

export const rays = (
  id: string,
  c1: string,
  c2: string,
  rayCount = 16,
  rayCenterX = 0.5,
  rayCenterY = 0.5,
  name = 'Sunburst Rays'
): DivisionLayer =>
  baseDiv(id, name, 'rays', [c1, c2], { rayCount, rayCenterX, rayCenterY });

export const borderDiv = (
  id: string,
  inner: string,
  border: string,
  borderWidth = 0.1,
  name = 'Bordure'
): DivisionLayer => baseDiv(id, name, 'border', [inner, border], { borderWidth });

export const serrated = (
  id: string,
  flyColor: string,
  hoistColor: string,
  rayCount = 9,
  crossOffset = 0.28,
  name = 'Serrated Hoist'
): DivisionLayer =>
  baseDiv(id, name, 'serrated', [hoistColor, flyColor], {
    rayCount,
    crossOffset,
  });

export const wavy = (
  id: string,
  colors: string[],
  rayCount = 4,
  name = 'Wavy Stripes'
): DivisionLayer => baseDiv(id, name, 'wavy-stripes', colors, { rayCount });

export const seychelles = (
  id: string,
  colors: string[],
  name = 'Radiating Wedges'
): DivisionLayer => baseDiv(id, name, 'seychelles-rays', colors);

export function shape(
  partial: Partial<ShapeLayer> & { id: string; name: string; shape: ShapeLayer['shape']; fill: string }
): ShapeLayer {
  return {
    type: 'shape',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.4,
    height: 0.4,
    rotation: 0,
    flipX: false,
    flipY: false,
    stroke: '#000000',
    strokeWidth: 0,
    points: 5,
    innerRadius: 0.4,
    cornerRadius: 0,
    crescentOffset: 0.25,
    crescentScale: 0.82,
    ...partial,
  };
}

export const disc = (
  id: string,
  fill: string,
  x = 0.5,
  y = 0.5,
  size = 0.5,
  name = 'Disc'
): ShapeLayer => shape({ id, name, shape: 'circle', fill, x, y, width: size, height: size });

export const star = (
  id: string,
  fill: string,
  x = 0.5,
  y = 0.5,
  size = 0.35,
  points = 5,
  rotation = 0,
  name = 'Star'
): ShapeLayer =>
  shape({ id, name, shape: 'star', fill, x, y, width: size, height: size, points, rotation });

export const crescent = (
  id: string,
  fill: string,
  x = 0.5,
  y = 0.5,
  size = 0.45,
  rotation = 0,
  name = 'Crescent'
): ShapeLayer =>
  shape({ id, name, shape: 'crescent', fill, x, y, width: size, height: size, rotation });

export const diamond = (
  id: string,
  fill: string,
  x = 0.5,
  y = 0.5,
  w = 0.9,
  h = 0.72,
  name = 'Diamond'
): ShapeLayer => shape({ id, name, shape: 'polygon', points: 4, fill, x, y, width: w, height: h });

export function charge(
  partial: Partial<ChargeLayer> & { id: string; name: string; chargeId: string; fill: string }
): ChargeLayer {
  return {
    type: 'charge',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.4,
    height: 0.4,
    rotation: 0,
    flipX: false,
    flipY: false,
    secondaryFill: '#FFFFFF',
    stroke: '#000000',
    strokeWidth: 0,
    ...partial,
  };
}

export function shield(
  partial: Partial<ShieldLayer> & { id: string; name: string }
): ShieldLayer {
  return {
    type: 'shield',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.34,
    height: 0.4,
    rotation: 0,
    flipX: false,
    flipY: false,
    shieldStyle: 'heater',
    division: 'quarterly',
    colors: ['#C8102E', '#FACC15', '#003087', '#FFFFFF'],
    borderColor: '#FACC15',
    borderWidth: 4,
    stripeCount: 6,
    ...partial,
  };
}

export function pattern(partial: Partial<PatternLayer> & { id: string; name: string }): PatternLayer {
  return {
    type: 'pattern',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 1.3,
    height: 0.88,
    rotation: 0,
    flipX: false,
    flipY: false,
    patternKind: 'seme',
    chargeId: 'fleur-de-lis',
    fill: '#FACC15',
    stroke: '#111827',
    strokeWidth: 0,
    count: 12,
    rows: 4,
    cols: 5,
    staggered: true,
    itemScale: 0.58,
    rotateOutward: false,
    ...partial,
  };
}

export function svgLayer(
  partial: Partial<SvgLayer> & { id: string; name: string; rawSvg: string; viewBox: string }
): SvgLayer {
  return {
    type: 'svg',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.4,
    height: 0.4,
    rotation: 0,
    flipX: false,
    flipY: false,
    colorMap: {},
    preserveAspectRatio: true,
    ...partial,
  };
}

export function textLayer(
  partial: Partial<TextLayer> & { id: string; name: string; text: string }
): TextLayer {
  return {
    type: 'text',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.5,
    height: 0.14,
    rotation: 0,
    flipX: false,
    flipY: false,
    fontFamily: 'Cinzel',
    fontSize: 40,
    fontWeight: 700,
    letterSpacing: 3,
    fill: '#FACC15',
    stroke: '#111827',
    strokeWidth: 0,
    arcRadius: 0,
    ...partial,
  };
}

const UNION_JACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30"><clipPath id="uj"><path d="M0,0 v30 h60 v-30 z"/></clipPath><g clip-path="url(#uj)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="2.5"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>`;

export function unionJackCanton(id: string, ratioW: number, ratioH: number): SvgLayer {
  const halfWidthInHeightUnits = (ratioH / ratioW) * 0.5;
  return svgLayer({
    id,
    name: 'Union Jack Canton',
    rawSvg: UNION_JACK_SVG,
    viewBox: '0 0 60 30',
    x: 0.25,
    y: 0.25,
    width: Number(halfWidthInHeightUnits.toFixed(4)),
    height: 0.5,
    preserveAspectRatio: false,
  });
}

function makeStarPoints(cx: number, cy: number, r: number, innerRatio = 0.38): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * innerRatio;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

export function buildStarsGridSvg(count: number, rows: number, cols: number, fill = '#FFFFFF'): string {
  const stars: string[] = [];
  if (count === 50 && rows === 9) {
    for (let row = 0; row < 9; row++) {
      const even = row % 2 === 0;
      const c = even ? 6 : 5;
      const y = 11 + row * 9.75;
      for (let col = 0; col < c; col++) {
        const x = even ? 10 + col * 16 : 18 + col * 16;
        stars.push(`<polygon points="${makeStarPoints(x, y, 3.8)}" fill="${fill}" />`);
      }
    }
  } else {
    let added = 0;
    const dx = 84 / Math.max(1, cols - 1 || 1);
    const dy = 80 / Math.max(1, rows - 1 || 1);
    for (let r = 0; r < rows && added < count; r++) {
      for (let c = 0; c < cols && added < count; c++) {
        const cx = cols === 1 ? 50 : 8 + c * dx;
        const cy = rows === 1 ? 50 : 10 + r * dy;
        stars.push(`<polygon points="${makeStarPoints(cx, cy, Math.min(8, 36 / Math.max(rows, cols)))}" fill="${fill}" />`);
        added++;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${stars.join('')}</svg>`;
}

export function buildStarCircleSvg(count: number, fill = '#FFCC00', radius = 36, starR = 6.2): string {
  const stars: string[] = [];
  for (let i = 0; i < count; i++) {
    const angle = ((i * (360 / count) - 90) * Math.PI) / 180;
    const cx = 50 + radius * Math.cos(angle);
    const cy = 50 + radius * Math.sin(angle);
    stars.push(`<polygon points="${makeStarPoints(cx, cy, starR)}" fill="${fill}" />`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${stars.join('')}</svg>`;
}

export function buildSouthernCrossSvg(fill = '#FFFFFF', stars = 5): string {
  const list: Array<[number, number, number]> = [
    [50, 14, 7.5],
    [50, 86, 8.2],
    [22, 46, 7.2],
    [76, 38, 6.8],
  ];
  if (stars >= 5) list.push([60, 56, 4.4]);
  const markup = list
    .map(([x, y, r]) => `<polygon points="${makeStarPoints(x, y, r)}" fill="${fill}" />`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${markup}</svg>`;
}

export const NEPAL_MOON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
  '<path d="M 2.00 30.34 A 48.00 48.00 0 0 0 98.00 30.34 A 51.57 51.57 0 0 1 2.00 30.34 Z" fill="#FFFFFF"/>' +
  '<polygon points="27.66,52.68 19.58,46.63 29.36,44.13 24.21,35.44 34.21,36.88 32.77,26.89 41.45,32.04 43.95,22.25 50.00,30.34 56.05,22.25 58.55,32.04 67.23,26.89 65.79,36.88 75.79,35.44 70.64,44.13 80.42,46.63 72.34,52.68 72.34,66.26 50.00,70.00 27.66,66.26" fill="#FFFFFF"/>' +
  '</svg>';

export interface EmblemSpec {
  file: string;
  localUrl?: string;
  name: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  fallback?: 'shield' | 'eagle' | 'star' | 'circle' | 'lion' | 'crown';
  fallbackColor?: string;
}

export interface PresetSpec {
  id: string;
  name: string;
  category: PresetCategory;
  region?: string;
  ratio?: [number, number];
  cut?: FlagCut;
  bg?: string;
  desc: string;
  layers: FlagLayer[];
  emblems?: EmblemSpec[];
}

export function makePreset(spec: PresetSpec): FlagPreset {
  const [ratioW, ratioH] = spec.ratio ?? [2, 3];
  const layers = [...spec.layers];
  const wikimediaEmblems: PresetWikimediaEmblem[] = (spec.emblems ?? []).map((em) => ({
    fileTitle: em.file,
    localUrl: em.localUrl,
    name: em.name,
    x: em.x ?? 0.5,
    y: em.y ?? 0.5,
    width: em.w ?? 0.4,
    height: em.h ?? 0.44,
  }));

  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    region: spec.region,
    description: spec.desc,
    wikimediaEmblems: wikimediaEmblems.length > 0 ? wikimediaEmblems : undefined,
    document: {
      name: spec.name,
      ratioW,
      ratioH,
      cut: spec.cut ?? 'rectangle',
      backgroundColor: spec.bg ?? '#FFFFFF',
      layers,
    },
  };
}
