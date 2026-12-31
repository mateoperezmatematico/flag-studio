export type FlagCut =
  | 'rectangle'
  | 'circle'
  | 'custom-svg'
  | 'swallowtail'
  | 'swallowtail-tongue'
  | 'pennant'
  | 'double-pennant'
  | 'burgee'
  | 'guidon'
  | 'gonfalon';

export type MaskFitMode = 'meet' | 'slice' | 'none';

export interface CustomFlagMask {
  name: string;
  rawSvg: string;
  viewBox: string;
  fit: MaskFitMode;
  aspectRatio: number;
  offsetX?: number; // -1..1 fraction of canvas width
  offsetY?: number; // -1..1 fraction of canvas height
  zoom?: number; // 0.3..4
  source?: SvgSourceMeta;
}

export type ClipRegion =
  | 'none'
  | 'canton'
  | 'left-half'
  | 'right-half'
  | 'top-half'
  | 'bottom-half'
  | 'diag-tl'
  | 'diag-br'
  | 'diag-tr'
  | 'diag-bl'
  | 'q1'
  | 'q2'
  | 'q3'
  | 'q4';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten';

export type DivisionKind =
  | 'solid'
  | 'horizontal-stripes'
  | 'vertical-stripes'
  | 'nordic-cross'
  | 'symmetric-cross'
  | 'saltire'
  | 'diagonal-bend'
  | 'diagonal-sinister'
  | 'quarterly'
  | 'per-saltire'
  | 'chevron'
  | 'pall'
  | 'canton'
  | 'rays'
  | 'border'
  | 'serrated'
  | 'wavy-stripes'
  | 'seychelles-rays';

export type ShieldStyle =
  | 'heater'
  | 'french'
  | 'iberian'
  | 'swiss'
  | 'polish'
  | 'lozenge'
  | 'oval'
  | 'kite';

export type ShieldDivision =
  | 'solid'
  | 'per-pale'
  | 'per-fess'
  | 'quarterly'
  | 'per-bend'
  | 'per-saltire'
  | 'chevron'
  | 'chief'
  | 'bordure'
  | 'paly'
  | 'barry';

export interface BaseLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  clipToCanton?: boolean;
  clipRegion?: ClipRegion;
  groupId?: string;
}

export interface PositionedTransform {
  x: number; // 0..1 fraction of canvas width
  y: number; // 0..1 fraction of canvas height
  width: number; // fraction of canvas height (ratio-independent emblem sizing)
  height: number; // fraction of canvas height
  rotation: number; // degrees
  flipX: boolean;
  flipY: boolean;
}

export interface DivisionLayer extends BaseLayer {
  type: 'division';
  kind: DivisionKind;
  colors: string[];
  weights?: number[];
  crossThickness: number;
  crossOffset: number;
  fimbriationColor?: string;
  fimbriationWidth?: number;
  cantonWidth: number;
  cantonHeight: number;
  chevronDepth: number;
  rayCount: number;
  rayCenterX: number;
  rayCenterY: number;
  borderWidth: number;
}

export interface ShapeLayer extends BaseLayer, PositionedTransform {
  type: 'shape';
  shape: 'rect' | 'circle' | 'ellipse' | 'star' | 'polygon' | 'crescent' | 'ring';
  fill: string;
  stroke: string;
  strokeWidth: number;
  points: number;
  innerRadius: number;
  cornerRadius: number;
  crescentOffset: number;
  crescentScale: number;
}

export interface ChargeLayer extends BaseLayer, PositionedTransform {
  type: 'charge';
  chargeId: string;
  fill: string;
  secondaryFill: string;
  stroke: string;
  strokeWidth: number;
}

export interface ShieldLayer extends BaseLayer, PositionedTransform {
  type: 'shield';
  shieldStyle: ShieldStyle;
  division: ShieldDivision;
  colors: string[];
  borderColor: string;
  borderWidth: number;
  stripeCount: number;
  innerChargeId?: string;
  innerChargeColor?: string;
  innerChargeScale?: number;
}

export interface SvgSourceMeta {
  provider: 'wikimedia' | 'paste' | 'file';
  title?: string;
  pageUrl?: string;
  author?: string;
  license?: string;
  fallbackUrl?: string;
}

export interface SvgLayer extends BaseLayer, PositionedTransform {
  type: 'svg';
  rawSvg: string;
  viewBox: string;
  colorMap: Record<string, string>;
  tintColor?: string;
  useTint?: boolean;
  preserveAspectRatio: boolean;
  source?: SvgSourceMeta;
}

export interface TextLayer extends BaseLayer, PositionedTransform {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  arcRadius: number;
}

export interface PatternLayer extends BaseLayer, PositionedTransform {
  type: 'pattern';
  patternKind: 'star-circle' | 'star-grid' | 'seme';
  chargeId: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  count: number;
  rows: number;
  cols: number;
  staggered: boolean;
  itemScale: number;
  rotateOutward: boolean;
}

export type FlagLayer =
  | DivisionLayer
  | ShapeLayer
  | ChargeLayer
  | ShieldLayer
  | SvgLayer
  | TextLayer
  | PatternLayer;

export type PositionedLayer = Exclude<FlagLayer, DivisionLayer>;

export interface FlagDocument {
  id: string;
  name: string;
  ratioW: number;
  ratioH: number;
  cut: FlagCut;
  customMask?: CustomFlagMask;
  cutOutlineColor?: string;
  cutOutlineWidth?: number;
  cutShadow?: boolean;
  backgroundColor: string;
  layers: FlagLayer[];
  updatedAt: number;
}

export type PresetCategory =
  | 'National'
  | 'Territory'
  | 'Subdivision'
  | 'Historical'
  | 'Heraldic'
  | 'Naval';

export interface PresetWikimediaEmblem {
  fileTitle: string;
  localUrl?: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  placeholderLayerId?: string;
}

export interface FlagPreset {
  id: string;
  name: string;
  category: PresetCategory;
  region?: string;
  description: string;
  wikimediaEmblems?: PresetWikimediaEmblem[];
  document: Omit<FlagDocument, 'id' | 'updatedAt'>;
}

export interface CustomRatioPreset {
  id: string;
  label: string;
  ratioW: number;
  ratioH: number;
  note?: string;
}

export type LayerAlignTarget =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right'
  | 'center-x'
  | 'center-y'
  | 'hoist'
  | 'fly'
  | 'canton';

export type GuideStyle = 'none' | 'halves' | 'thirds' | 'vexillology';
