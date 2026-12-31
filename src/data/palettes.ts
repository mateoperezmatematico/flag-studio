import type { ClipRegion, DivisionKind, FlagCut } from '../types/flag';

export interface TinctureSwatch {
  name: string;
  heraldic: string;
  hex: string;
  kind: 'metal' | 'color' | 'stain';
}

export const HERALDIC_TINCTURES: TinctureSwatch[] = [
  { name: 'Gold (Or)', heraldic: 'Or', hex: '#FACC15', kind: 'metal' },
  { name: 'Silver (Argent)', heraldic: 'Argent', hex: '#FFFFFF', kind: 'metal' },
  { name: 'Red (Gules)', heraldic: 'Gules', hex: '#C8102E', kind: 'color' },
  { name: 'Blue (Azure)', heraldic: 'Azure', hex: '#003087', kind: 'color' },
  { name: 'Black (Sable)', heraldic: 'Sable', hex: '#111827', kind: 'color' },
  { name: 'Green (Vert)', heraldic: 'Vert', hex: '#007A33', kind: 'color' },
  { name: 'Purple (Purpure)', heraldic: 'Purpure', hex: '#6D28D9', kind: 'color' },
  { name: 'Murrey', heraldic: 'Murrey', hex: '#881337', kind: 'stain' },
  { name: 'Tenné', heraldic: 'Tenné', hex: '#C2410C', kind: 'stain' },
  { name: 'Bleu Celeste', heraldic: 'Bleu Celeste', hex: '#38BDF8', kind: 'color' },
];

export interface ColorGroup {
  name: string;
  colors: { label: string; hex: string }[];
}

export const VEXILLOLOGY_PALETTES: ColorGroup[] = [
  {
    name: 'Classic Flag',
    colors: [
      { label: 'Old Glory Red', hex: '#B22234' },
      { label: 'Crimson', hex: '#CE1126' },
      { label: 'Old Glory Blue', hex: '#3C3B6E' },
      { label: 'Royal Blue', hex: '#003580' },
      { label: 'Imperial Gold', hex: '#FFCD00' },
      { label: 'Emerald', hex: '#006B3F' },
      { label: 'Pure White', hex: '#FFFFFF' },
      { label: 'Jet Black', hex: '#0F172A' },
    ],
  },
  {
    name: 'Nordic & Maritime',
    colors: [
      { label: 'Swedish Blue', hex: '#006AA7' },
      { label: 'Swedish Yellow', hex: '#FECC02' },
      { label: 'Dannebrog Red', hex: '#C8102E' },
      { label: 'Norwegian Blue', hex: '#00205B' },
      { label: 'Iceland Sky', hex: '#02529C' },
      { label: 'Finnish Blue', hex: '#002F6C' },
    ],
  },
  {
    name: 'Pan-African & Pan-Arab',
    colors: [
      { label: 'Pan-African Red', hex: '#E31B23' },
      { label: 'Pan-African Green', hex: '#00853F' },
      { label: 'Pan-African Gold', hex: '#FDEF42' },
      { label: 'Pan-Arab Green', hex: '#007A3D' },
      { label: 'Pan-Arab Red', hex: '#CE1126' },
      { label: 'Ochre', hex: '#D97706' },
    ],
  },
];

export const ASPECT_RATIO_PRESETS: { label: string; ratioW: number; ratioH: number; note: string }[] = [
  { label: '2:3', ratioW: 2, ratioH: 3, note: 'Standard (FR, IT, JP)' },
  { label: '1:2', ratioW: 1, ratioH: 2, note: 'Commonwealth (UK, CA)' },
  { label: '3:5', ratioW: 3, ratioH: 5, note: 'Classic (DE, CH-Civil)' },
  { label: '10:19', ratioW: 10, ratioH: 19, note: 'United States' },
  { label: '1:1', ratioW: 1, ratioH: 1, note: 'Square (CH, VA)' },
  { label: '4:7', ratioW: 4, ratioH: 7, note: 'Nordic / Tall' },
  { label: '5:8', ratioW: 5, ratioH: 8, note: 'Nordic (SE, NO)' },
  { label: '7:10', ratioW: 7, ratioH: 10, note: 'Brazil / Argentina' },
];

export const FLAG_CUTS: { id: FlagCut; label: string; desc: string }[] = [
  { id: 'rectangle', label: 'Rectangle', desc: 'Standard rectangular flag' },
  { id: 'circle', label: 'Circle Icon', desc: 'Circular crop for avatars & icons' },
  { id: 'custom-svg', label: 'SVG Mask', desc: 'Custom SVG silhouette (flag maps)' },
  { id: 'swallowtail', label: 'Swallowtail', desc: 'Notched naval & cavalry ensign' },
  { id: 'swallowtail-tongue', label: 'Triple Tail', desc: 'Scandinavian state & royal ensign' },
  { id: 'pennant', label: 'Pennant', desc: 'Tapering triangular streamer' },
  { id: 'double-pennant', label: 'Double Pennant', desc: 'Nepali stacked twin-triangle banner' },
  { id: 'burgee', label: 'Burgee', desc: 'Tapering yacht & club swallowtail' },
  { id: 'guidon', label: 'Guidon', desc: 'Rounded-end swallowtail banner' },
  { id: 'gonfalon', label: 'Gonfalon', desc: 'Vertical banner with triple base' },
];

export const DIVISION_OPTIONS: { kind: DivisionKind; label: string; defaultColors: string[] }[] = [
  { kind: 'solid', label: 'Solid Field', defaultColors: ['#003580'] },
  { kind: 'horizontal-stripes', label: 'Horizontal Stripes', defaultColors: ['#C8102E', '#FFFFFF', '#003580'] },
  { kind: 'vertical-stripes', label: 'Vertical Pale', defaultColors: ['#003580', '#FFFFFF', '#C8102E'] },
  { kind: 'nordic-cross', label: 'Nordic Cross', defaultColors: ['#006AA7', '#FECC02'] },
  { kind: 'symmetric-cross', label: 'St George Cross', defaultColors: ['#FFFFFF', '#C8102E'] },
  { kind: 'saltire', label: 'Saltire', defaultColors: ['#005EB8', '#FFFFFF'] },
  { kind: 'diagonal-bend', label: 'Diagonal Bend', defaultColors: ['#007A33', '#FACC15', '#003087'] },
  { kind: 'diagonal-sinister', label: 'Bend Sinister', defaultColors: ['#009739', '#FEDD00', '#002776'] },
  { kind: 'quarterly', label: 'Quarterly', defaultColors: ['#C8102E', '#FACC15', '#003087', '#FFFFFF'] },
  { kind: 'per-saltire', label: 'Per Saltire', defaultColors: ['#007A33', '#FACC15', '#111827', '#FACC15'] },
  { kind: 'chevron', label: 'Hoist Triangle', defaultColors: ['#11457E', '#FFFFFF', '#D7141A'] },
  { kind: 'pall', label: 'Pall (Y-Shape)', defaultColors: ['#007A4D', '#111827', '#DE3831', '#002395'] },
  { kind: 'canton', label: 'Canton Field', defaultColors: ['#FFFFFF', '#003580'] },
  { kind: 'rays', label: 'Sunburst Rays', defaultColors: ['#FFFFFF', '#BC002D'] },
  { kind: 'border', label: 'Bordure Frame', defaultColors: ['#007A33', '#FACC15'] },
  { kind: 'serrated', label: 'Serrated Hoist', defaultColors: ['#FFFFFF', '#8A1538'] },
  { kind: 'wavy-stripes', label: 'Wavy Stripes', defaultColors: ['#005EB8', '#FFFFFF', '#005EB8', '#FFFFFF'] },
  {
    kind: 'seychelles-rays',
    label: 'Radiating Wedges',
    defaultColors: ['#003D88', '#FCD955', '#D92223', '#FFFFFF', '#007A39'],
  },
];

export const CLIP_REGION_OPTIONS: { id: ClipRegion; label: string }[] = [
  { id: 'none', label: 'None (Full Flag)' },
  { id: 'canton', label: 'Canton (Top-Left)' },
  { id: 'left-half', label: 'Left Half (Hoist)' },
  { id: 'right-half', label: 'Right Half (Fly)' },
  { id: 'top-half', label: 'Top Half' },
  { id: 'bottom-half', label: 'Bottom Half' },
  { id: 'diag-tl', label: 'Diagonal Top-Left' },
  { id: 'diag-br', label: 'Diagonal Bottom-Right' },
  { id: 'diag-tr', label: 'Diagonal Top-Right' },
  { id: 'diag-bl', label: 'Diagonal Bottom-Left' },
  { id: 'q1', label: 'Quarter 1 (Top-Left)' },
  { id: 'q2', label: 'Quarter 2 (Top-Right)' },
  { id: 'q3', label: 'Quarter 3 (Bot-Left)' },
  { id: 'q4', label: 'Quarter 4 (Bot-Right)' },
];
