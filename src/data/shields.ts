import type { ShieldDivision, ShieldStyle } from '../types/flag';

export interface ShieldDef {
  id: ShieldStyle;
  name: string;
  origin: string;
  /** Path in 0 0 100 120 viewBox */
  path: string;
}

export const SHIELD_DEFS: ShieldDef[] = [
  {
    id: 'heater',
    name: 'Heater',
    origin: 'Classic Medieval',
    path: 'M 8 6 L 92 6 L 92 48 C 92 86 50 114 50 114 C 50 114 8 86 8 48 Z',
  },
  {
    id: 'french',
    name: 'Modern French',
    origin: 'Continental',
    path: 'M 8 6 L 92 6 L 92 88 Q 92 104 72 104 L 56 104 L 50 114 L 44 104 L 28 104 Q 8 104 8 88 Z',
  },
  {
    id: 'iberian',
    name: 'Iberian',
    origin: 'Spanish / Portuguese',
    path: 'M 8 6 L 92 6 L 92 68 A 42 46 0 0 1 8 68 Z',
  },
  {
    id: 'swiss',
    name: 'Swiss',
    origin: 'Alpine / Escutcheon',
    path: 'M 8 6 Q 30 16 50 6 Q 70 16 92 6 L 90 58 C 88 90 50 114 50 114 C 50 114 12 90 10 58 Z',
  },
  {
    id: 'polish',
    name: 'Polish',
    origin: 'Renaissance Cartouche',
    path: 'M 10 10 Q 50 2 90 10 Q 82 36 92 62 C 88 90 50 114 50 114 C 50 114 12 90 8 62 Q 18 36 10 10 Z',
  },
  {
    id: 'lozenge',
    name: 'Lozenge',
    origin: 'Diamond Escutcheon',
    path: 'M 50 4 L 94 60 L 50 116 L 6 60 Z',
  },
  {
    id: 'oval',
    name: 'Cartouche Oval',
    origin: 'Ecclesiastical',
    path: 'M 50 6 A 42 54 0 1 1 49.99 6 Z',
  },
  {
    id: 'kite',
    name: 'Norman Kite',
    origin: 'Early Medieval',
    path: 'M 10 26 A 40 22 0 0 1 90 26 L 50 116 Z',
  },
];

export const SHIELD_DIVISIONS: { id: ShieldDivision; label: string; colorCount: number }[] = [
  { id: 'solid', label: 'Solid', colorCount: 1 },
  { id: 'per-pale', label: 'Per Pale', colorCount: 2 },
  { id: 'per-fess', label: 'Per Fess', colorCount: 2 },
  { id: 'quarterly', label: 'Quarterly', colorCount: 4 },
  { id: 'per-bend', label: 'Per Bend', colorCount: 2 },
  { id: 'per-saltire', label: 'Per Saltire', colorCount: 4 },
  { id: 'chevron', label: 'Chevron', colorCount: 2 },
  { id: 'chief', label: 'Chief', colorCount: 2 },
  { id: 'bordure', label: 'Bordure', colorCount: 2 },
  { id: 'paly', label: 'Paly', colorCount: 2 },
  { id: 'barry', label: 'Barry', colorCount: 2 },
];

export function getShieldPath(style: ShieldStyle): string {
  return SHIELD_DEFS.find((s) => s.id === style)?.path ?? SHIELD_DEFS[0].path;
}

export function buildShieldDivisionMarkup(
  division: ShieldDivision,
  colors: string[],
  stripeCount = 6
): string {
  const c0 = colors[0] || '#C8102E';
  const c1 = colors[1] || '#FACC15';
  const c2 = colors[2] || c1;
  const c3 = colors[3] || c0;
  const count = Math.max(2, Math.min(12, stripeCount));

  switch (division) {
    case 'solid':
      return `<rect x="0" y="0" width="100" height="120" fill="${c0}" />`;
    case 'per-pale':
      return `<rect x="0" y="0" width="50" height="120" fill="${c0}" /><rect x="50" y="0" width="50" height="120" fill="${c1}" />`;
    case 'per-fess':
      return `<rect x="0" y="0" width="100" height="58" fill="${c0}" /><rect x="0" y="58" width="100" height="62" fill="${c1}" />`;
    case 'quarterly':
      return [
        `<rect x="0" y="0" width="50" height="58" fill="${c0}" />`,
        `<rect x="50" y="0" width="50" height="58" fill="${c1}" />`,
        `<rect x="0" y="58" width="50" height="62" fill="${c2}" />`,
        `<rect x="50" y="58" width="50" height="62" fill="${c3}" />`,
      ].join('');
    case 'per-bend':
      return `<rect x="0" y="0" width="100" height="120" fill="${c0}" /><polygon points="0,0 100,120 0,120" fill="${c1}" />`;
    case 'per-saltire':
      return [
        `<polygon points="0,0 100,0 50,58" fill="${c0}" />`,
        `<polygon points="100,0 100,120 50,58" fill="${c1}" />`,
        `<polygon points="0,120 100,120 50,58" fill="${c2}" />`,
        `<polygon points="0,0 0,120 50,58" fill="${c3}" />`,
      ].join('');
    case 'chevron':
      return [
        `<rect x="0" y="0" width="100" height="120" fill="${c0}" />`,
        `<polygon points="0,78 50,36 100,78 100,100 50,58 0,100" fill="${c1}" />`,
      ].join('');
    case 'chief':
      return `<rect x="0" y="0" width="100" height="120" fill="${c0}" /><rect x="0" y="0" width="100" height="36" fill="${c1}" />`;
    case 'bordure':
      return `<rect x="0" y="0" width="100" height="120" fill="${c1}" /><rect x="14" y="14" width="72" height="92" rx="16" fill="${c0}" />`;
    case 'paly': {
      const w = 100 / count;
      return Array.from({ length: count }, (_, i) => {
        const fill = i % 2 === 0 ? c0 : c1;
        return `<rect x="${(i * w).toFixed(2)}" y="0" width="${(w + 0.3).toFixed(2)}" height="120" fill="${fill}" />`;
      }).join('');
    }
    case 'barry': {
      const h = 120 / count;
      return Array.from({ length: count }, (_, i) => {
        const fill = i % 2 === 0 ? c0 : c1;
        return `<rect x="0" y="${(i * h).toFixed(2)}" width="100" height="${(h + 0.3).toFixed(2)}" fill="${fill}" />`;
      }).join('');
    }
    default:
      return `<rect x="0" y="0" width="100" height="120" fill="${c0}" />`;
  }
}
