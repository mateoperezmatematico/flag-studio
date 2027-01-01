export type ChargeCategory =
  | 'Stars & Celestial'
  | 'Heraldic Beasts'
  | 'Crosses'
  | 'Crowns & Royalty'
  | 'Nature'
  | 'Maritime & Tools'
  | 'Symbols';

export interface ChargeDef {
  id: string;
  name: string;
  category: ChargeCategory;
  /** Primary SVG markup inside 0 0 100 100 viewBox using {FILL} and {FILL2} tokens */
  markup: string;
  supportsSecondary?: boolean;
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number, pts: number, rotDeg = -90): string {
  const coords: string[] = [];
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = ((rotDeg + (i * 180) / pts) * Math.PI) / 180;
    coords.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return coords.join(' ');
}

function crescentPath(cx: number, cy: number, R: number, r2: number, dx: number): string {
  const a = (R * R - r2 * r2 + dx * dx) / (2 * dx);
  const h = Math.sqrt(Math.max(0, R * R - a * a));
  const ix = cx + a;
  const iy1 = cy - h;
  const iy2 = cy + h;
  const largeOuter = a > 0 ? 1 : 0;
  const largeInner = a - dx > 0 ? 1 : 0;
  return `M ${ix.toFixed(2)} ${iy1.toFixed(2)} A ${R.toFixed(2)} ${R.toFixed(2)} 0 ${largeOuter} 0 ${ix.toFixed(2)} ${iy2.toFixed(2)} A ${r2.toFixed(2)} ${r2.toFixed(2)} 0 ${largeInner} 1 ${ix.toFixed(2)} ${iy1.toFixed(2)} Z`;
}

function sunRaysPath(): string {
  const rays: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a1 = ((i * 22.5 - 5) * Math.PI) / 180;
    const a2 = ((i * 22.5) * Math.PI) / 180;
    const a3 = ((i * 22.5 + 5) * Math.PI) / 180;
    const rIn = 24;
    const rOut = i % 2 === 0 ? 48 : 38;
    const p1 = `${(50 + rIn * Math.cos(a1)).toFixed(2)},${(50 + rIn * Math.sin(a1)).toFixed(2)}`;
    const p2 = `${(50 + rOut * Math.cos(a2)).toFixed(2)},${(50 + rOut * Math.sin(a2)).toFixed(2)}`;
    const p3 = `${(50 + rIn * Math.cos(a3)).toFixed(2)},${(50 + rIn * Math.sin(a3)).toFixed(2)}`;
    rays.push(`M ${p1} L ${p2} L ${p3} Z`);
  }
  return rays.join(' ');
}

export const CHARGE_CATEGORIES: ChargeCategory[] = [
  'Stars & Celestial',
  'Heraldic Beasts',
  'Crosses',
  'Crowns & Royalty',
  'Nature',
  'Maritime & Tools',
  'Symbols',
];

export const CHARGES: ChargeDef[] = [
  // Stars & Celestial
  {
    id: 'star-5',
    name: 'Mullet (5-Pt Star)',
    category: 'Stars & Celestial',
    markup: `<polygon points="${starPoints(50, 52, 44, 17, 5)}" fill="{FILL}" />`,
  },
  {
    id: 'star-6',
    name: '6-Pointed Star',
    category: 'Stars & Celestial',
    markup: `<polygon points="${starPoints(50, 50, 44, 24, 6)}" fill="{FILL}" />`,
  },
  {
    id: 'star-7',
    name: 'Commonwealth Star',
    category: 'Stars & Celestial',
    markup: `<polygon points="${starPoints(50, 50, 45, 20, 7)}" fill="{FILL}" />`,
  },
  {
    id: 'star-8',
    name: 'Octagram Star',
    category: 'Stars & Celestial',
    markup: `<polygon points="${starPoints(50, 50, 45, 19, 8)}" fill="{FILL}" />`,
  },
  {
    id: 'sun-splendour',
    name: 'Sun in Splendour',
    category: 'Stars & Celestial',
    supportsSecondary: true,
    markup: `<path d="${sunRaysPath()}" fill="{FILL}" /><circle cx="50" cy="50" r="22" fill="{FILL}" /><circle cx="50" cy="50" r="15" fill="{FILL2}" opacity="0.25" />`,
  },
  {
    id: 'crescent',
    name: 'Crescent Moon',
    category: 'Stars & Celestial',
    markup: `<path d="${crescentPath(48, 50, 40, 32, 10)}" fill="{FILL}" />`,
  },
  {
    id: 'crescent-star',
    name: 'Crescent & Star',
    category: 'Stars & Celestial',
    supportsSecondary: true,
    markup: `<path d="${crescentPath(42, 50, 36, 29, 9)}" fill="{FILL}" /><polygon points="${starPoints(68, 50, 15, 6, 5, -18)}" fill="{FILL2}" />`,
  },
  {
    id: 'star-david',
    name: 'Star of David',
    category: 'Stars & Celestial',
    markup: `<polygon points="50,10 84.64,70 15.36,70" fill="none" stroke="{FILL}" stroke-width="7.5" stroke-linejoin="miter" /><polygon points="50,90 84.64,30 15.36,30" fill="none" stroke="{FILL}" stroke-width="7.5" stroke-linejoin="miter" />`,
  },

  // Heraldic Beasts
  {
    id: 'eagle-displayed',
    name: 'Imperial Eagle',
    category: 'Heraldic Beasts',
    supportsSecondary: true,
    markup: `<path d="M50 12 C56 12 60 16 61 21 L68 19 L62 25 C60 28 58 31 58 35 L78 24 C86 20 93 22 95 27 L78 36 L93 36 C90 42 82 44 74 44 L89 48 C84 53 75 53 66 50 L79 58 C73 61 65 58 58 53 C57 62 56 69 60 76 L69 83 L63 85 L57 79 L54 88 L50 93 L46 88 L43 79 L37 85 L31 83 L40 76 C44 69 43 62 42 53 C35 58 27 61 21 58 L34 50 C25 53 16 53 11 48 L26 44 C18 44 10 42 7 36 L22 36 L5 27 C7 22 14 20 22 24 L42 35 C42 31 40 28 38 25 L32 19 L39 21 C40 16 44 12 50 12 Z" fill="{FILL}" /><circle cx="48" cy="18" r="2" fill="{FILL2}" />`,
  },
  {
    id: 'double-eagle',
    name: 'Double-Headed Eagle',
    category: 'Heraldic Beasts',
    supportsSecondary: true,
    markup: `<path d="M50 28 C47 22 42 15 34 14 L26 17 L33 21 C36 24 38 28 38 33 L18 22 C10 19 5 22 4 27 L20 35 L6 36 C9 42 17 44 25 44 L11 49 C16 54 25 53 34 50 L22 59 C28 62 36 59 42 53 L41 72 L31 82 L37 85 L44 78 L47 89 L50 94 L53 89 L56 78 L63 85 L69 82 L59 72 L58 53 C64 59 72 62 78 59 L66 50 C75 53 84 54 89 49 L75 44 C83 44 91 42 94 36 L80 35 L96 27 C95 22 90 19 82 22 L62 33 C62 28 64 24 67 21 L74 17 L66 14 C58 15 53 22 50 28 Z" fill="{FILL}" /><polygon points="43,10 47,16 50,9 53,16 57,10 55,19 45,19" fill="{FILL2}" />`,
  },
  {
    id: 'lion-rampant',
    name: 'Lion Rampant',
    category: 'Heraldic Beasts',
    supportsSecondary: true,
    markup: `<path d="M58 12 C64 12 69 17 69 23 C69 28 65 31 61 33 L73 31 L78 27 L79 31 L73 36 L62 39 L74 44 L78 40 L80 44 L73 49 L59 46 C59 54 57 62 59 69 L72 78 L75 84 L69 86 L62 79 L54 74 L48 84 L45 92 L38 92 L41 82 L47 70 C44 63 43 56 44 48 L31 53 L26 49 L30 45 L42 40 C42 35 45 31 48 28 C44 26 42 22 44 17 C46 13 52 12 58 12 Z M39 67 C30 66 23 58 24 47 C24 38 30 31 24 23 C20 18 23 13 28 15 C32 17 31 24 29 31 C27 38 28 53 38 59 Z" fill="{FILL}" /><circle cx="62" cy="19" r="2" fill="{FILL2}" />`,
  },
  {
    id: 'dove-peace',
    name: 'Heraldic Dove',
    category: 'Heraldic Beasts',
    markup: `<path d="M84 26 C72 28 62 35 55 43 C51 30 42 18 26 12 C32 24 34 34 31 44 C22 42 14 37 8 30 C12 43 22 52 34 55 C27 62 18 66 10 66 C22 72 37 70 48 61 C54 69 63 76 74 79 L78 72 C71 67 66 60 64 52 C71 45 79 38 90 34 L86 29 L93 26 Z" fill="{FILL}" />`,
  },

  // Crosses
  {
    id: 'cross-greek',
    name: 'Greek Cross',
    category: 'Crosses',
    markup: `<path d="M36 10 H64 V36 H90 V64 H64 V90 H36 V64 H10 V36 H36 Z" fill="{FILL}" />`,
  },
  {
    id: 'cross-maltese',
    name: 'Maltese Cross',
    category: 'Crosses',
    markup: `<path d="M24 8 L50 22 L76 8 L60 44 L92 24 L78 50 L92 76 L60 56 L76 92 L50 78 L24 92 L40 56 L8 76 L22 50 L8 24 L40 44 Z" fill="{FILL}" />`,
  },
  {
    id: 'cross-iron',
    name: 'Cross Pattée',
    category: 'Crosses',
    markup: `<path d="M30 10 Q50 16 70 10 Q60 35 60 40 Q65 40 90 30 Q84 50 90 70 Q65 60 60 60 Q60 65 70 90 Q50 84 30 90 Q40 65 40 60 Q35 60 10 70 Q16 50 10 30 Q35 40 40 40 Q40 35 30 10 Z" fill="{FILL}" />`,
  },
  {
    id: 'cross-celtic',
    name: 'Celtic Cross',
    category: 'Crosses',
    markup: `<path d="M40 8 H60 V92 H40 Z M10 40 H90 V60 H10 Z" fill="{FILL}" /><circle cx="50" cy="50" r="24" fill="none" stroke="{FILL}" stroke-width="8" />`,
  },
  {
    id: 'cross-saltire',
    name: 'Saltire Cross (X)',
    category: 'Crosses',
    markup: `<path d="M23.83 11.11 L50 37.27 L76.17 11.11 L88.89 23.83 L62.73 50 L88.89 76.17 L76.17 88.89 L50 62.73 L23.83 88.89 L11.11 76.17 L37.27 50 L11.11 23.83 Z" fill="{FILL}" />`,
  },

  // Crowns & Royalty
  {
    id: 'fleur-de-lis',
    name: 'Fleur-de-lis',
    category: 'Crowns & Royalty',
    markup: `<path d="M50 8 C42 22 41 38 45 56 C38 44 29 36 19 37 C11 38 9 47 15 53 C21 59 31 56 36 62 L24 62 V70 H43 C42 78 37 86 29 90 C38 91 45 87 50 80 C55 87 62 91 71 90 C63 86 58 78 57 70 H76 V62 L64 62 C69 56 79 59 85 53 C91 47 89 38 81 37 C71 36 62 44 55 56 C59 38 58 22 50 8 Z" fill="{FILL}" />`,
  },
  {
    id: 'crown-royal',
    name: 'Royal Crown',
    category: 'Crowns & Royalty',
    supportsSecondary: true,
    markup: `<path d="M47 12 H53 V18 H59 V24 H53 V30 H47 V24 H41 V18 H47 Z" fill="{FILL}" /><path d="M16 74 L10 40 L30 53 L50 32 L70 53 L90 40 L84 74 Z" fill="{FILL}" /><rect x="16" y="77" width="68" height="10" rx="3" fill="{FILL}" /><circle cx="32" cy="82" r="2.6" fill="{FILL2}" /><circle cx="50" cy="82" r="2.6" fill="{FILL2}" /><circle cx="68" cy="82" r="2.6" fill="{FILL2}" />`,
  },
  {
    id: 'crown-mural',
    name: 'Mural Crown',
    category: 'Crowns & Royalty',
    supportsSecondary: true,
    markup: `<path d="M14 78 L18 42 H30 V52 H42 V36 H58 V52 H70 V42 H82 L86 78 Z" fill="{FILL}" /><rect x="14" y="81" width="72" height="8" rx="2" fill="{FILL}" /><rect x="44" y="60" width="12" height="18" rx="6" fill="{FILL2}" />`,
  },

  // Nature
  {
    id: 'maple-leaf',
    name: 'Maple Leaf',
    category: 'Nature',
    markup: `<path d="M50 8 L58 24 L69 20 L64 42 L77 32 L79 40 L92 43 L85 54 L90 61 L69 66 L71 75 L53 72 L53 93 H47 L47 72 L29 75 L31 66 L10 61 L15 54 L8 43 L21 40 L23 32 L36 42 L31 20 L42 24 Z" fill="{FILL}" />`,
  },
  {
    id: 'cedar-tree',
    name: 'Cedar Tree',
    category: 'Nature',
    markup: `<path d="M50 8 L63 26 H55 L71 42 H60 L79 58 H63 L86 74 H56 V92 H44 V74 H14 L37 58 H21 L40 42 H29 L45 26 H37 Z" fill="{FILL}" />`,
  },
  {
    id: 'laurel-wreath',
    name: 'Laurel Wreath',
    category: 'Nature',
    markup: `<path d="M46 86 C25 81 12 63 14 42 C16 26 26 15 39 11 C32 19 29 29 29 41 C29 58 37 73 48 80 Z M54 86 C75 81 88 63 86 42 C84 26 74 15 61 11 C68 19 71 29 71 41 C71 58 63 73 52 80 Z" fill="{FILL}" /><circle cx="22" cy="40" r="4" fill="{FILL}" /><circle cx="78" cy="40" r="4" fill="{FILL}" /><circle cx="26" cy="26" r="4" fill="{FILL}" /><circle cx="74" cy="26" r="4" fill="{FILL}" /><circle cx="26" cy="56" r="4" fill="{FILL}" /><circle cx="74" cy="56" r="4" fill="{FILL}" /><circle cx="35" cy="70" r="4" fill="{FILL}" /><circle cx="65" cy="70" r="4" fill="{FILL}" />`,
  },
  {
    id: 'wheat-sheaf',
    name: 'Wheat Stalk',
    category: 'Nature',
    markup: `<path d="M50 12 V88 M50 22 L38 14 C38 22 43 26 50 28 M50 22 L62 14 C62 22 57 26 50 28 M50 36 L34 26 C34 35 41 40 50 42 M50 36 L66 26 C66 35 59 40 50 42 M50 50 L34 40 C34 49 41 54 50 56 M50 50 L66 40 C66 49 59 54 50 56 M50 64 L36 54 C36 63 42 68 50 70 M50 64 L64 54 C64 63 58 68 50 70" stroke="{FILL}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" />`,
  },
  {
    id: 'olive-branch',
    name: 'Olive Branch',
    category: 'Nature',
    markup: `<path d="M22 82 C36 66 56 44 82 18" stroke="{FILL}" stroke-width="5" stroke-linecap="round" fill="none" /><ellipse cx="38" cy="54" rx="10" ry="5" transform="rotate(-35 38 54)" fill="{FILL}" /><ellipse cx="54" cy="38" rx="10" ry="5" transform="rotate(-35 54 38)" fill="{FILL}" /><ellipse cx="70" cy="24" rx="9" ry="4.5" transform="rotate(-35 70 24)" fill="{FILL}" /><ellipse cx="50" cy="64" rx="10" ry="5" transform="rotate(20 50 64)" fill="{FILL}" /><ellipse cx="66" cy="48" rx="10" ry="5" transform="rotate(20 66 48)" fill="{FILL}" />`,
  },

  // Maritime & Tools
  {
    id: 'anchor',
    name: 'Naval Anchor',
    category: 'Maritime & Tools',
    markup: `<circle cx="50" cy="18" r="8" fill="none" stroke="{FILL}" stroke-width="6" /><rect x="46" y="25" width="8" height="58" fill="{FILL}" /><rect x="30" y="34" width="40" height="7" rx="3" fill="{FILL}" /><path d="M18 58 C20 78 34 88 50 88 C66 88 80 78 82 58 L90 62 L84 46 L72 56 L77 58 C75 72 64 80 50 80 C36 80 25 72 23 58 L28 56 L16 46 L10 62 Z" fill="{FILL}" />`,
  },
  {
    id: 'crossed-swords',
    name: 'Crossed Swords',
    category: 'Maritime & Tools',
    supportsSecondary: true,
    markup: `<polygon points="18,14 26,14 78,66 72,72" fill="{FILL}" /><polygon points="82,14 74,14 22,66 28,72" fill="{FILL}" /><rect x="64" y="64" width="20" height="6" rx="2" transform="rotate(-45 74 67)" fill="{FILL2}" /><rect x="16" y="64" width="20" height="6" rx="2" transform="rotate(45 26 67)" fill="{FILL2}" /><line x1="76" y1="70" x2="86" y2="80" stroke="{FILL2}" stroke-width="6" stroke-linecap="round" /><line x1="24" y1="70" x2="14" y2="80" stroke="{FILL2}" stroke-width="6" stroke-linecap="round" />`,
  },
  {
    id: 'compass-rose',
    name: 'Compass Rose',
    category: 'Maritime & Tools',
    supportsSecondary: true,
    markup: `<polygon points="50,6 58,42 94,50 58,58 50,94 42,58 6,50 42,42" fill="{FILL}" /><polygon points="22,22 46,42 50,50 42,46" fill="{FILL2}" /><polygon points="78,22 58,46 50,50 54,42" fill="{FILL2}" /><polygon points="78,78 54,58 50,50 58,54" fill="{FILL2}" /><polygon points="22,78 42,54 50,50 46,58" fill="{FILL2}" />`,
  },
  {
    id: 'gear-cog',
    name: 'Industrial Gear',
    category: 'Maritime & Tools',
    markup: `<path d="M44 8 H56 L58 18 A32 32 0 0 1 66 22 L75 16 L84 25 L78 34 A32 32 0 0 1 82 42 L92 44 V56 L82 58 A32 32 0 0 1 78 66 L84 75 L75 84 L66 78 A32 32 0 0 1 58 82 L56 92 H44 L42 82 A32 32 0 0 1 34 78 L25 84 L16 75 L22 66 A32 32 0 0 1 18 58 L8 56 V44 L18 42 A32 32 0 0 1 22 34 L16 25 L25 16 L34 22 A32 32 0 0 1 42 18 Z M50 32 A18 18 0 1 0 50 68 A18 18 0 1 0 50 32 Z" fill="{FILL}" fill-rule="evenodd" />`,
  },

  // Symbols
  {
    id: 'castle-tower',
    name: 'Castle Tower',
    category: 'Symbols',
    supportsSecondary: true,
    markup: `<path d="M24 14 H34 V24 H44 V14 H56 V24 H66 V14 H76 V34 L70 40 V80 L76 88 H24 L30 80 V40 L24 34 Z" fill="{FILL}" /><rect x="42" y="58" width="16" height="30" rx="8" fill="{FILL2}" />`,
  },
  {
    id: 'scales-justice',
    name: 'Scales of Justice',
    category: 'Symbols',
    markup: `<rect x="47" y="14" width="6" height="68" fill="{FILL}" /><rect x="30" y="82" width="40" height="7" rx="3" fill="{FILL}" /><rect x="18" y="24" width="64" height="5" rx="2.5" fill="{FILL}" /><path d="M22 29 L12 56 H32 Z M78 29 L68 56 H88 Z" fill="none" stroke="{FILL}" stroke-width="3" /><path d="M10 56 A12 10 0 0 0 34 56 Z M66 56 A12 10 0 0 0 90 56 Z" fill="{FILL}" />`,
  },
  {
    id: 'harp',
    name: 'Celtic Harp',
    category: 'Symbols',
    supportsSecondary: true,
    markup: `<path d="M24 16 C42 14 58 26 78 20 C76 42 68 68 52 84 H24 V74 L30 28 C25 25 22 21 24 16 Z" fill="{FILL}" /><path d="M36 30 L34 74 M46 28 L42 74 M56 27 L49 74 M66 25 L55 74" stroke="{FILL2}" stroke-width="2.5" />`,
  },
  {
    id: 'ribbon-scroll',
    name: 'Motto Scroll',
    category: 'Symbols',
    supportsSecondary: true,
    markup: `<path d="M8 42 L22 36 V62 L8 68 L15 55 Z M92 42 L78 36 V62 L92 68 L85 55 Z" fill="{FILL2}" /><path d="M18 32 Q50 22 82 32 V56 Q50 46 18 56 Z" fill="{FILL}" />`,
  },
];

export function getChargeById(id: string): ChargeDef | undefined {
  return CHARGES.find((c) => c.id === id);
}
