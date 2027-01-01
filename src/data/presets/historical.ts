import type { FlagCut, FlagPreset } from '../../types/flag';
import {
  bend,
  borderDiv,
  buildStarCircleSvg,
  buildStarsGridSvg,
  cantonDiv,
  charge,
  chevron,
  crescent,
  diamond,
  disc,
  hStripes,
  makePreset,
  NEPAL_MOON_SVG,
  nordic,
  pattern,
  quarterly,
  rays,
  sCross,
  saltire,
  shape,
  sinister,
  solid,
  star,
  svgLayer,
  textLayer,
  unionJackCanton,
  vStripes,
  wavy,
} from './builder';

interface HistDef {
  id: string;
  name: string;
  region: string;
  ratio?: [number, number];
  cut?: FlagCut;
  desc: string;
  bg?: string;
  kind: 'solid' | 'h' | 'v' | 'nordic' | 'cross' | 'saltire' | 'bend' | 'sinister' | 'q' | 'chev' | 'border' | 'rays' | 'seme';
  colors: string[];
  weights?: number[];
  fimb?: string;
  emblem?: string;
  localUrl?: string;
  ex?: number;
  ey?: number;
  ew?: number;
  eh?: number;
  fb?: 'shield' | 'eagle' | 'star' | 'circle' | 'lion' | 'crown';
  fc?: string;
  uj?: boolean;
  stars?: [number, number, number];
}

function buildHist(d: HistDef): FlagPreset {
  const ratio = d.ratio ?? [2, 3];
  const layers = [];
  switch (d.kind) {
    case 'h':
      layers.push(hStripes(`${d.id}-d`, d.colors, d.weights));
      break;
    case 'v':
      layers.push(vStripes(`${d.id}-d`, d.colors, d.weights));
      break;
    case 'nordic':
      layers.push(nordic(`${d.id}-d`, d.colors[0], d.colors[1], d.fimb, 0.055, 0.18, 0.36));
      break;
    case 'cross':
      layers.push(sCross(`${d.id}-d`, d.colors[0], d.colors[1], d.fimb, 0.055, 0.2));
      break;
    case 'saltire':
      layers.push(saltire(`${d.id}-d`, d.colors[0], d.colors[1], d.fimb, 0.045, 0.18));
      break;
    case 'bend':
      layers.push(bend(`${d.id}-d`, d.colors, d.weights));
      break;
    case 'sinister':
      layers.push(sinister(`${d.id}-d`, d.colors, d.weights));
      break;
    case 'q':
      layers.push(quarterly(`${d.id}-d`, [d.colors[0], d.colors[1], d.colors[2], d.colors[3]]));
      break;
    case 'chev':
      layers.push(chevron(`${d.id}-d`, d.colors, 0.45));
      break;
    case 'border':
      layers.push(borderDiv(`${d.id}-d`, d.colors[0], d.colors[1], 0.1));
      break;
    case 'rays':
      layers.push(rays(`${d.id}-d`, d.colors[0], d.colors[1], 16, 0.5, 0.5));
      break;
    case 'seme':
      layers.push(
        solid(`${d.id}-d`, d.colors[0]),
        pattern({
          id: `${d.id}-sem`,
          name: 'Semé Field',
          patternKind: 'seme',
          chargeId: 'fleur-de-lis',
          fill: d.colors[1] ?? '#FACC15',
          rows: 4,
          cols: 6,
          staggered: true,
          itemScale: 0.42,
          width: 1.4,
          height: 0.9,
          opacity: 0.8,
        })
      );
      break;
    case 'solid':
    default:
      layers.push(solid(`${d.id}-d`, d.colors[0]));
      break;
  }
  if (d.uj) {
    layers.push(unionJackCanton(`${d.id}-uj`, ratio[0], ratio[1]));
  }
  if (d.stars) {
    const [count, rows, cols] = d.stars;
    layers.push(
      cantonDiv(`${d.id}-can`, '#002868', 0.4, 7 / 13),
      svgLayer({
        id: `${d.id}-st`,
        name: `${count} Stars`,
        rawSvg: rows === 0 ? buildStarCircleSvg(count, '#FFFFFF', 35, 8) : buildStarsGridSvg(count, rows, cols, '#FFFFFF'),
        viewBox: '0 0 100 100',
        x: 0.2,
        y: 7 / 26,
        width: rows === 0 ? 0.42 : 0.68,
        height: 0.44,
      })
    );
  }
  if (d.id === 'hi-gr-k') {
    layers.push(
      svgLayer({ id: `${d.id}-cr`, name: 'Greek Royal Crown', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><path d="M16 58 L20 26 L36 42 L50 18 L64 42 L80 26 L84 58 Z" fill="#FACC15" stroke="#8B6914" stroke-width="2"/><rect x="16" y="58" width="68" height="10" rx="2" fill="#FACC15" stroke="#8B6914" stroke-width="2"/><path d="M46 4 H54 V18 H46 Z M41 8 H59 V14 H41 Z" fill="#FACC15"/></svg>', viewBox: '0 0 100 80', x: 0.5, y: 0.5, width: 0.24, height: 0.2 })
    );
  }
  if (d.id === 'hi-otto') {
    layers.push(
      shape({ id: `${d.id}-c`, name: 'Ottoman Crescent', shape: 'crescent', fill: '#FFFFFF', x: 0.355, y: 0.5, width: 0.5, height: 0.5, crescentScale: 0.8, crescentOffset: 0.25 }),
      star(`${d.id}-s`, '#FFFFFF', 0.575, 0.5, 0.25, 5, -18, 'Ottoman Star')
    );
  }
  if (d.id === 'hi-eg-k') {
    layers.push(
      crescent(`${d.id}-c`, '#FFFFFF', 0.48, 0.5, 0.46),
      star(`${d.id}-s1`, '#FFFFFF', 0.52, 0.34, 0.1),
      star(`${d.id}-s2`, '#FFFFFF', 0.56, 0.5, 0.1),
      star(`${d.id}-s3`, '#FFFFFF', 0.52, 0.66, 0.1)
    );
  }
  if (d.id === 'hi-texas-rep' || d.id === 'hi-west-fl') {
    layers.push(star(`${d.id}-ls`, d.id === 'hi-texas-rep' ? '#FACC15' : '#FFFFFF', 0.5, 0.5, 0.48));
  }
  if (d.id === 'hi-rio-grande') {
    layers.push(
      cantonDiv(`${d.id}-bar`, '#CE1126', 0.333, 1),
      star(`${d.id}-s1`, '#FFFFFF', 0.167, 0.22, 0.14),
      star(`${d.id}-s2`, '#FFFFFF', 0.167, 0.5, 0.14),
      star(`${d.id}-s3`, '#FFFFFF', 0.167, 0.78, 0.14)
    );
  }
  if (d.id === 'hi-yucatan') {
    layers.push(
      cantonDiv(`${d.id}-bar`, '#008000', 0.333, 1),
      star(`${d.id}-s1`, '#FFFFFF', 0.09, 0.26, 0.12),
      star(`${d.id}-s2`, '#FFFFFF', 0.244, 0.26, 0.12),
      star(`${d.id}-s3`, '#FFFFFF', 0.167, 0.5, 0.12),
      star(`${d.id}-s4`, '#FFFFFF', 0.09, 0.74, 0.12),
      star(`${d.id}-s5`, '#FFFFFF', 0.244, 0.74, 0.12)
    );
  }
  if (d.id === 'hi-artigas') {
    layers.push(
      svgLayer({ id: `${d.id}-bend`, name: 'Red Federalist Bend', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100"><line x1="-20" y1="-15" x2="170" y2="115" stroke="#CE1126" stroke-width="18"/></svg>', viewBox: '0 0 150 100', x: 0.5, y: 0.5, width: 1.5, height: 1, preserveAspectRatio: false })
    );
  }
  if (d.id === 'hi-dutch-ant') {
    layers.push(
      sCross(`${d.id}-red`, 'transparent', '#DC171D', undefined, 0, 0.33),
      { ...sCross(`${d.id}-blue`, 'transparent', '#012A87', undefined, 0, 0.33), clipRegion: 'left-half' as const },
      { ...sCross(`${d.id}-blue2`, 'transparent', '#012A87', undefined, 0, 0.33), clipRegion: 'right-half' as const },
      star(`${d.id}-s1`, '#FFFFFF', 0.5, 0.4, 0.09),
      star(`${d.id}-s2`, '#FFFFFF', 0.425, 0.48, 0.09),
      star(`${d.id}-s3`, '#FFFFFF', 0.575, 0.48, 0.09),
      star(`${d.id}-s4`, '#FFFFFF', 0.455, 0.59, 0.09),
      star(`${d.id}-s5`, '#FFFFFF', 0.545, 0.59, 0.09)
    );
  }
  if (d.id === 'hi-br-emp') {
    layers.push(diamond(`${d.id}-dm`, '#FEDF00', 0.5, 0.5, 1.15, 0.72, 'Imperial Diamond'));
  }
  if (d.id === 'hi-ah') {
    layers.push({ ...hStripes(`${d.id}-hu`, ['#ED2939', '#FFFFFF', '#008D46']), clipRegion: 'right-half' as const });
  }
  if (d.id === 'hi-kongo') {
    layers.push(
      charge({ id: `${d.id}-x`, name: 'Red X of Kongo', chargeId: 'cross-saltire', fill: '#CE1126', x: 0.5, y: 0.5, width: 0.68, height: 0.68 })
    );
  }
  if (d.id === 'hi-burma-k') {
    layers.push(disc(`${d.id}-disc`, '#DA291C', 0.38, 0.5, 0.66, 'Red Disc'));
  }
  if (d.id === 'hi-burma-1943') {
    layers.push(disc(`${d.id}-disc`, '#FFFFFF', 0.5, 0.5, 0.66, 'White Disc'));
  }
  if (d.id === 'hi-normandy') {
    layers.push(
      charge({ id: `${d.id}-l1`, name: 'Golden Leopard Top', chargeId: 'lion-rampant', fill: '#FACC15', x: 0.5, y: 0.32, width: 0.38, height: 0.32 }),
      charge({ id: `${d.id}-l2`, name: 'Golden Leopard Bottom', chargeId: 'lion-rampant', fill: '#FACC15', x: 0.5, y: 0.68, width: 0.38, height: 0.32 })
    );
  }
  if (d.id === 'hi-manch') {
    layers.push(
      svgLayer({ id: `${d.id}-mc`, name: 'Four-Color Canton', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 50"><rect y="0" width="60" height="12.5" fill="#CE1126"/><rect y="12.5" width="60" height="12.5" fill="#0038A8"/><rect y="25" width="60" height="12.5" fill="#FFFFFF"/><rect y="37.5" width="60" height="12.5" fill="#000000"/></svg>', viewBox: '0 0 60 50', x: 0.25, y: 0.25, width: 0.75, height: 0.5, preserveAspectRatio: false })
    );
  }
  if (d.id === 'hi-geo-1918') {
    layers.push(
      svgLayer({ id: `${d.id}-gc`, name: 'Black-White Canton', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect y="0" width="60" height="20" fill="#000000"/><rect y="20" width="60" height="20" fill="#FFFFFF"/></svg>', viewBox: '0 0 60 40', x: 0.2, y: 0.25, width: 0.6, height: 0.5, preserveAspectRatio: false })
    );
  }
  if (d.id === 'hi-transvaal') {
    layers.push(cantonDiv(`${d.id}-gr`, '#007A3D', 0.25, 1));
  }
  if (d.id === 'hi-byz') {
    layers.push(
      textLayer({ id: `${d.id}-b1`, name: 'Beta Top-Left', text: 'B', x: 0.23, y: 0.22, width: 0.34, height: 0.34, rotation: 180, fontFamily: 'Cinzel', fontSize: 165, fontWeight: 700, letterSpacing: 0, fill: '#FFD700', strokeWidth: 0 }),
      textLayer({ id: `${d.id}-b2`, name: 'Beta Bottom-Left', text: 'B', x: 0.23, y: 0.78, width: 0.34, height: 0.34, rotation: 180, fontFamily: 'Cinzel', fontSize: 165, fontWeight: 700, letterSpacing: 0, fill: '#FFD700', strokeWidth: 0 }),
      textLayer({ id: `${d.id}-b3`, name: 'Beta Top-Right', text: 'B', x: 0.77, y: 0.22, width: 0.34, height: 0.34, rotation: 0, fontFamily: 'Cinzel', fontSize: 165, fontWeight: 700, letterSpacing: 0, fill: '#FFD700', strokeWidth: 0 }),
      textLayer({ id: `${d.id}-b4`, name: 'Beta Bottom-Right', text: 'B', x: 0.77, y: 0.78, width: 0.34, height: 0.34, rotation: 0, fontFamily: 'Cinzel', fontSize: 165, fontWeight: 700, letterSpacing: 0, fill: '#FFD700', strokeWidth: 0 })
    );
  }
  if (d.id === 'hi-wi-fed') {
    layers.length = 0;
    layers.push(
      wavy(`${d.id}-sea`, ['#002B7F', '#FFFFFF', '#002B7F', '#FFFFFF', '#002B7F', '#FFFFFF', '#002B7F', '#FFFFFF', '#002B7F'], 4, 'Caribbean Waves'),
      disc(`${d.id}-sun`, '#FFCC00', 0.5, 0.5, 0.42, 'Caribbean Sun')
    );
  }
  if (d.id === 'hi-nep-old') {
    layers.length = 0;
    layers.push(
      borderDiv(`${d.id}-d`, '#DC143C', '#003893', 0.03),
      svgLayer({ id: `${d.id}-m`, name: 'Royal Moon (Chandra)', rawSvg: NEPAL_MOON_SVG, viewBox: '0 0 100 100', x: 0.2457, y: 0.3787, width: 0.2854, height: 0.2854 }),
      shape({ id: `${d.id}-s`, name: 'Twelve-Rayed Sun (Surya)', shape: 'star', fill: '#FFFFFF', points: 12, innerRadius: 0.634, x: 0.2457, y: 0.7273, width: 0.2943, height: 0.2943 })
    );
  }
  if (d.id === 'hi-nz-tribes') {
    layers.push(
      cantonDiv(`${d.id}-can`, '#00247D', 0.5, 0.5, 'Blue Canton'),
      { ...sCross(`${d.id}-cx`, 'transparent', '#C8102E', '#FFFFFF', 0.035, 0.12, 'Canton Cross'), clipRegion: 'canton' as const },
      star(`${d.id}-s1`, '#FFFFFF', 0.115, 0.125, 0.11, 8, 22.5),
      star(`${d.id}-s2`, '#FFFFFF', 0.385, 0.125, 0.11, 8, 22.5),
      star(`${d.id}-s3`, '#FFFFFF', 0.115, 0.375, 0.11, 8, 22.5),
      star(`${d.id}-s4`, '#FFFFFF', 0.385, 0.375, 0.11, 8, 22.5)
    );
  }
  if (d.id === 'hi-ussr' || d.id === 'hi-rs-fr' || d.id === 'hi-ua-sr') {
    layers.push(
      shape({
        id: `${d.id}-redstar`,
        name: 'Gold-Edged Red Star',
        shape: 'star',
        fill: '#CC0000',
        stroke: '#FFD700',
        strokeWidth: 4,
        points: 5,
        x: d.ex ?? 0.167,
        y: d.id === 'hi-ussr' ? 0.115 : 0.125,
        width: d.id === 'hi-ussr' ? 0.115 : 0.105,
        height: d.id === 'hi-ussr' ? 0.115 : 0.105,
      })
    );
  }
  if (d.id === 'hi-ca-1846') {
    layers.push(star(`${d.id}-star`, '#B71234', 0.167, 0.22, 0.2));
  }
  if (d.id === 'hi-ph-1898') {
    layers.push(
      star(`${d.id}-s1`, '#FCD116', 0.06, 0.15, 0.1),
      star(`${d.id}-s2`, '#FCD116', 0.06, 0.85, 0.1),
      star(`${d.id}-s3`, '#FCD116', 0.36, 0.5, 0.1)
    );
  }
  if (d.id === 'hi-yugo-sfr' || d.id === 'hi-rs-sr') {
    layers.push(
      svgLayer({
        id: `${d.id}-star`,
        name: 'Gold-Edged Red Star',
        rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="50,6 61.8,37.8 95.6,37.8 68.4,57.5 78.6,89.4 50,69.8 21.4,89.4 31.6,57.5 4.4,37.8 38.2,37.8" fill="#DE0000" stroke="#FFCE00" stroke-width="5" stroke-linejoin="miter"/></svg>',
        viewBox: '0 0 100 100',
        x: 0.5,
        y: 0.5,
        width: 0.52,
        height: 0.52,
      })
    );
  }
  return makePreset({
    id: d.id,
    name: d.name,
    category: 'Historical',
    region: d.region,
    ratio,
    cut: d.cut,
    bg: d.bg ?? d.colors[0],
    desc: d.desc,
    layers,
    emblems: d.emblem
      ? [{ file: d.emblem, localUrl: d.localUrl, name: `${d.name} Emblem`, x: d.ex ?? 0.5, y: d.ey ?? 0.5, w: d.ew ?? 0.46, h: d.eh ?? 0.54 }]
      : undefined,
  });
}

// Curated 206 Historical Flags across 6 regions (omitting Nazi/extremist hate symbols)
const DEFS: HistDef[] = [
  // ===================== EMPIRES & DYNASTIES (36) =====================
  { id: 'hi-roman', name: 'Roman Empire (SPQR)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#8B0000'], desc: 'Imperial crimson vexillum with SPQR eagle', emblem: 'File:Roman_SPQR_banner.svg', ew: 0.52, eh: 0.62, fb: 'eagle' },
  { id: 'hi-byz', name: 'Byzantine Empire (Palaiologos)', region: 'Empires & Dynasties', kind: 'cross', colors: ['#9E1B32', '#FFD700'], desc: 'Crimson banner with golden tetragrammic cross and four firesteels' },
  { id: 'hi-hre', name: 'Holy Roman Empire', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFCE00'], desc: 'Imperial Or banner with double-headed Reichsadler', emblem: 'File:Arms_of_the_Holy_Roman_Empire_(after_1433).svg', ew: 0.68, eh: 0.72, fb: 'eagle', fc: '#111827' },
  { id: 'hi-hre-1', name: 'Holy Roman Empire (1200–1400)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFCE00'], desc: 'Early single-headed Imperial Eagle banner', emblem: 'File:Holy_Roman_Empire_Arms-single_head.svg', ew: 0.62, eh: 0.68, fb: 'eagle', fc: '#111827' },
  { id: 'hi-kfr', name: 'Kingdom of France', region: 'Empires & Dynasties', kind: 'seme', colors: ['#002395', '#FACC15'], desc: 'Azure semé-de-lis with Royal Arms of France', emblem: 'File:Arms_of_the_Kingdom_of_France.svg', ew: 0.42, eh: 0.5, fb: 'shield' },
  { id: 'hi-fr1', name: 'First French Empire (Napoleonic)', region: 'Empires & Dynasties', kind: 'v', colors: ['#002395', '#FFFFFF', '#ED2939'], desc: 'French tricolour with Napoleonic Imperial Eagle', emblem: 'File:Napoleonic_Eagle.svg', ew: 0.4, eh: 0.44, fb: 'eagle' },
  { id: 'hi-fr-rest', name: 'Bourbon Restoration France', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFFFFF'], desc: 'White royal standard of the House of Bourbon (1815–1830)', emblem: 'File:Arms_of_the_Kingdom_of_France.svg', ew: 0.44, eh: 0.52, fb: 'shield' },
  { id: 'hi-au-emp', name: 'Austrian Empire (1804–1867)', region: 'Empires & Dynasties', kind: 'h', colors: ['#000000', '#FFCE00'], desc: 'Habsburg black-over-gold imperial banner' },
  { id: 'hi-ah', name: 'Austria-Hungary (1869–1918)', region: 'Empires & Dynasties', kind: 'h', colors: ['#ED2939', '#FFFFFF', '#ED2939'], desc: 'Civil ensign of the Dual Monarchy', emblem: 'File:Flag_of_Austria-Hungary_(1869-1918).svg', localUrl: './emblems/austria-hungary-arms.svg', ex: 0.5012, ey: 0.378, ew: 1.1823, eh: 0.6209 },
  { id: 'hi-de-emp', name: 'German Empire (1871–1918)', region: 'Empires & Dynasties', kind: 'h', colors: ['#000000', '#FFFFFF', '#DD0000'], desc: 'Black-white-red imperial tricolour' },
  { id: 'hi-de-war', name: 'Imperial German War Ensign (1903)', region: 'Empires & Dynasties', kind: 'cross', colors: ['#FFFFFF', '#000000'], fimb: '#FFFFFF', desc: 'Reichskriegsflagge of the German Empire', emblem: 'File:Coat_of_arms_of_Prussia.svg', ew: 0.32, eh: 0.38 },
  { id: 'hi-pru', name: 'Kingdom of Prussia (1892–1918)', region: 'Empires & Dynasties', kind: 'h', colors: ['#000000', '#FFFFFF', '#000000'], weights: [1, 3, 1], desc: 'Prussian black-white-black banner with eagle', emblem: 'File:Coat_of_arms_of_Prussia.svg', ew: 0.42, eh: 0.5, fb: 'eagle', fc: '#111827' },
  { id: 'hi-pru-1701', name: 'Kingdom of Prussia (1701)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFFFFF'], desc: 'Early crowned Prussian eagle flag', emblem: 'File:Coat_of_arms_of_Prussia.svg', ew: 0.54, eh: 0.62, fb: 'eagle', fc: '#111827' },
  { id: 'hi-ru-emp', name: 'Russian Empire (Romanov 1858)', region: 'Empires & Dynasties', kind: 'h', colors: ['#000000', '#FFCC00', '#FFFFFF'], desc: 'Black-gold-white dynastic tricolour of the Romanovs' },
  { id: 'hi-ru-imp', name: 'Imperial Standard of Russia', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFCC00'], desc: 'Golden standard with black double-headed eagle', emblem: 'File:Coat_of_arms_of_the_Russian_Empire.svg', ew: 0.58, eh: 0.64, fb: 'eagle', fc: '#111827' },
  { id: 'hi-ru-1914', name: 'Russian Empire (1914–1917)', region: 'Empires & Dynasties', kind: 'h', colors: ['#FFFFFF', '#0039A6', '#D52B1E'], desc: 'Tricolour with yellow Romanov eagle canton', emblem: 'File:Coat_of_arms_of_the_Russian_Empire.svg', ex: 0.2, ey: 0.24, ew: 0.32, eh: 0.36, fb: 'eagle', fc: '#111827' },
  { id: 'hi-ussr', name: 'Soviet Union (USSR)', region: 'Empires & Dynasties', ratio: [1, 2], kind: 'solid', colors: ['#CC0000'], desc: 'Red banner with golden hammer, sickle, and star', emblem: 'File:Flag_of_the_Soviet_Union.svg', localUrl: './emblems/ussr-hammer-sickle.svg', ex: 0.1667, ey: 0.3125, ew: 0.256, eh: 0.256 },
  { id: 'hi-es-burg', name: 'Spanish Empire (Cross of Burgundy)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FFFFFF'], desc: 'Raguly Cross of Burgundy used across the Spanish Empire', emblem: 'File:Flag_of_Cross_of_Burgundy.svg', localUrl: './emblems/cross-of-burgundy.svg', ex: 0.5, ey: 0.5, ew: 1.5, eh: 1 },
  { id: 'hi-es-1785', name: 'Kingdom of Spain (1785–1931)', region: 'Empires & Dynasties', kind: 'h', colors: ['#AA151B', '#F1BF00', '#AA151B'], weights: [1, 2, 1], desc: 'Charles III naval and national ensign', emblem: 'File:Coat_of_Arms_of_Spain.svg', ex: 0.33, ey: 0.5, ew: 0.4, eh: 0.44, fb: 'shield' },
  { id: 'hi-es-rep', name: 'Second Spanish Republic (1931–1939)', region: 'Empires & Dynasties', kind: 'h', colors: ['#DA121A', '#FCDD09', '#630B57'], desc: 'Red-yellow-murrey republican tricolour', emblem: 'File:Escudo_de_la_Segunda_República_Española.svg', ew: 0.4, eh: 0.46, fb: 'shield' },
  { id: 'hi-pt-1830', name: 'Kingdom of Portugal (1830–1910)', region: 'Empires & Dynasties', kind: 'v', colors: ['#0038A8', '#FFFFFF'], desc: 'Blue and white constitutional monarchy flag', emblem: 'File:Flag_of_Portugal_(1830–1910).svg', localUrl: './emblems/portugal-1830-arms.svg', ex: 0.5, ey: 0.5004, ew: 0.4509, eh: 0.892 },
  { id: 'hi-pt-1143', name: 'County/Kingdom of Portugal (1143)', region: 'Empires & Dynasties', ratio: [1, 1], kind: 'cross', colors: ['#FFFFFF', '#0038A8'], desc: 'First royal banner of Afonso Henriques' },
  { id: 'hi-it-k', name: 'Kingdom of Italy (1861–1946)', region: 'Empires & Dynasties', kind: 'v', colors: ['#009246', '#FFFFFF', '#CE2B37'], desc: 'Italian Tricolore charged with the House of Savoy arms', emblem: 'File:Coat_of_arms_of_the_House_of_Savoy.svg', ew: 0.36, eh: 0.42, fb: 'shield' },
  { id: 'hi-kalmar', name: 'Kalmar Union (1397–1523)', region: 'Empires & Dynasties', kind: 'nordic', colors: ['#FFCC00', '#C8102E'], desc: 'Banner of the united Nordic crowns of Denmark, Norway, and Sweden' },
  { id: 'hi-se-emp', name: 'Swedish Empire (1650–1906)', region: 'Empires & Dynasties', ratio: [1, 2], cut: 'swallowtail-tongue', kind: 'nordic', colors: ['#006AA7', '#FECC02'], desc: 'Triple-tailed war ensign of the Swedish Empire' },
  { id: 'hi-plc', name: 'Polish–Lithuanian Commonwealth', region: 'Empires & Dynasties', kind: 'h', colors: ['#C8102E', '#FFFFFF', '#C8102E'], desc: 'Royal banner uniting the White Eagle and Vytis', emblem: 'File:Coat_of_arms_of_the_Polish-Lithuanian_Commonwealth.svg', ew: 0.44, eh: 0.5, fb: 'eagle' },
  { id: 'hi-gdl', name: 'Grand Duchy of Lithuania', region: 'Empires & Dynasties', kind: 'solid', colors: ['#C8102E'], desc: 'Crimson banner with charging Vytis knight', emblem: 'File:Coat_of_arms_of_Lithuania.svg', ew: 0.54, eh: 0.62, fb: 'shield' },
  { id: 'hi-otto', name: 'Ottoman Empire (1844–1922)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#E30A17'], desc: 'Late Ottoman crimson crescent and five-pointed star' },
  { id: 'hi-qing', name: 'Qing Dynasty (1889–1912)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#F9E300'], desc: 'Azure Dragon on Imperial yellow field', emblem: 'File:Flag_of_China_(1889–1912).svg', localUrl: './emblems/qing-dragon.svg', ex: 0.5103, ey: 0.4907, ew: 1.4161, eh: 0.8849 },
  { id: 'hi-mongol', name: 'Mongol Empire (Soyombo)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#0066B3'], desc: 'Tengri sky blue banner with golden Soyombo', emblem: 'File:Soyombo_symbol.svg', ew: 0.4, eh: 0.66, fb: 'star' },
  { id: 'hi-ming', name: 'Ming Dynasty (Imperial)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#FACC15'], desc: 'Imperial yellow banner of the Ming court' },
  { id: 'hi-mughal', name: 'Mughal Empire (Alam)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#006633'], desc: 'Green imperial standard with golden sun and lion', emblem: 'File:Flag_of_the_Mughal_Empire.svg', localUrl: './emblems/mughal-emblem.svg', ex: 0.5, ey: 0.5, ew: 1.5625, eh: 1 },
  { id: 'hi-jp-emp', name: 'Empire of Japan (Rising Sun)', region: 'Empires & Dynasties', kind: 'rays', colors: ['#FFFFFF', '#BC002D'], desc: 'Kyokujitsuki 16-rayed sun naval ensign' },
  { id: 'hi-gb-1707', name: 'Kingdom of Great Britain (1707)', region: 'Empires & Dynasties', ratio: [1, 2], kind: 'saltire', colors: ['#012169', '#FFFFFF'], desc: 'Original King’s Colours before St Patrick saltire' },
  { id: 'hi-eng-k', name: 'Kingdom of England (Royal Arms)', region: 'Empires & Dynasties', kind: 'solid', colors: ['#C8102E'], desc: 'Three lions passant guardant on gules', emblem: 'File:Royal_Arms_of_England_(1198-1340).svg', ew: 0.58, eh: 0.64 },
  { id: 'hi-scot-r', name: 'Kingdom of Scotland (Royal Standard)', region: 'Empires & Dynasties', kind: 'border', colors: ['#FACC15', '#C8102E'], desc: 'Lion Rampant of Scotland within double tressure', emblem: 'File:Royal_Banner_of_Scotland.svg', localUrl: './emblems/scotland-royal-lion.svg', ex: 0.5, ey: 0.5, ew: 1.4541, eh: 0.9541 },

  // ===================== EUROPE (52) =====================
  { id: 'hi-weimar', name: 'Weimar Republic (1919–1933)', region: 'Europe', ratio: [3, 5], kind: 'h', colors: ['#000000', '#DD0000', '#FFCE00'], desc: 'German republican tricolour' },
  { id: 'hi-ddr', name: 'East Germany (GDR 1959–1990)', region: 'Europe', ratio: [3, 5], kind: 'h', colors: ['#000000', '#DD0000', '#FFCE00'], desc: 'Black-red-gold with hammer and compass emblem', emblem: 'File:Coat_of_arms_of_East_Germany.svg', ew: 0.42, eh: 0.46, fb: 'circle' },
  { id: 'hi-west-de', name: 'German Confederation (1848)', region: 'Europe', ratio: [3, 5], kind: 'h', colors: ['#000000', '#DD0000', '#FFCE00'], desc: 'Frankfurt Parliament tricolour' },
  { id: 'hi-venice', name: 'Republic of Venice', region: 'Europe', ratio: [1, 2], cut: 'gonfalon', kind: 'solid', colors: ['#8B0000'], desc: 'Lion of St Mark banner of La Serenissima', emblem: 'File:Flag_of_Most_Serene_Republic_of_Venice.svg', localUrl: './emblems/venice-lion.svg', ex: 0.5, ey: 0.5, ew: 2, eh: 1 },
  { id: 'hi-genoa', name: 'Republic of Genoa', region: 'Europe', kind: 'cross', colors: ['#FFFFFF', '#CE1126'], desc: 'Maritime St George cross of Genoa' },
  { id: 'hi-florence', name: 'Republic of Florence', region: 'Europe', kind: 'solid', colors: ['#FFFFFF'], desc: 'Red Florentine iris (Giglio) on white field', emblem: 'File:Fleur_de_lis_of_Florence.svg', ew: 0.56, eh: 0.66, fb: 'star', fc: '#C8102E' },
  { id: 'hi-milan', name: 'Duchy of Milan', region: 'Europe', kind: 'cross', colors: ['#FFFFFF', '#C8102E'], desc: 'Cross of St Ambrose banner of Milan' },
  { id: 'hi-sardinia', name: 'Kingdom of Sardinia (1848)', region: 'Europe', kind: 'solid', colors: ['#0038A8'], desc: 'Savoy blue field with crowned canton', emblem: 'File:Coat_of_arms_of_the_House_of_Savoy.svg', ex: 0.25, ey: 0.28, ew: 0.36, eh: 0.4, fb: 'shield' },
  { id: 'hi-2sic', name: 'Kingdom of the Two Sicilies', region: 'Europe', kind: 'solid', colors: ['#FFFFFF'], desc: 'Bourbon-Two Sicilies arms on white field', emblem: 'File:Coat_of_arms_of_the_Kingdom_of_the_Two_Sicilies.svg', ew: 0.56, eh: 0.62, fb: 'shield' },
  { id: 'hi-papal', name: 'Papal States (1825–1870)', region: 'Europe', ratio: [1, 1], kind: 'v', colors: ['#FFE000', '#FFFFFF'], desc: 'Yellow and white papal banner with crossed keys', emblem: 'File:Flag_of_Vatican_City_(2023–present).svg', localUrl: './emblems/vatican-emblem.svg', ex: 0.7506, ey: 0.5068, ew: 0.3621, eh: 0.5367 },
  { id: 'hi-tuscany', name: 'Grand Duchy of Tuscany', region: 'Europe', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#CE1126'], desc: 'Red-white-red with Habsburg-Lorraine escutcheon', emblem: 'File:Coat_of_arms_of_Tuscany.svg', ew: 0.36, eh: 0.44, fb: 'shield' },
  { id: 'hi-castile', name: 'Crown of Castile', region: 'Europe', kind: 'q', colors: ['#C8102E', '#FFFFFF', '#FFFFFF', '#C8102E'], desc: 'Quartered castles of Castile and lions of León', emblem: 'File:Escudo_de_la_Corona_de_Castilla.svg', ew: 0.56, eh: 0.62, fb: 'shield' },
  { id: 'hi-aragon', name: 'Crown of Aragon (Senyera)', region: 'Europe', kind: 'h', colors: ['#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09'], desc: 'Four red pallets of Aragon on gold' },
  { id: 'hi-navarre', name: 'Kingdom of Navarre', region: 'Europe', kind: 'solid', colors: ['#C8102E'], desc: 'Golden chains of Navarre on gules', emblem: 'File:Escudo_de_Navarra.svg', ew: 0.56, eh: 0.62, fb: 'shield' },
  { id: 'hi-granada', name: 'Emirate of Granada (Nasrid)', region: 'Europe', kind: 'solid', colors: ['#C8102E'], desc: 'Crimson banner of the Nasrid dynasty' },
  { id: 'hi-bohemia', name: 'Kingdom of Bohemia', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#D7141A'], desc: 'White-over-red banner of the Bohemian Crown' },
  { id: 'hi-czechosl', name: 'Czechoslovakia (1920–1992)', region: 'Europe', kind: 'chev', colors: ['#11457E', '#FFFFFF', '#D7141A'], desc: 'Federal banner of Czech and Slovak lands' },
  { id: 'hi-hu-k', name: 'Kingdom of Hungary (1867–1918)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#CD2A3E', '#FFFFFF', '#436F4D'], desc: 'Hungarian tricolour with Crown of Saint Stephen', emblem: 'File:Coat_of_arms_of_Hungary.svg', ew: 0.36, eh: 0.44, fb: 'shield' },
  { id: 'hi-hu-arpad', name: 'Árpád Dynasty (Hungary)', region: 'Europe', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF'], desc: 'Eight alternating Árpád stripes' },
  { id: 'hi-yugo-k', name: 'Kingdom of Yugoslavia (1918–1941)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#003893', '#FFFFFF', '#DD0000'], desc: 'Pan-Slavic blue-white-red tricolour' },
  { id: 'hi-yugo-sfr', name: 'SFR Yugoslavia (1945–1992)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#003893', '#FFFFFF', '#DD0000'], desc: 'Pan-Slavic tricolour with gold-edged red star' },
  { id: 'hi-rs-k', name: 'Kingdom of Serbia (1882–1918)', region: 'Europe', kind: 'h', colors: ['#C6363C', '#0C4076', '#FFFFFF'], desc: 'Serbian tricolour with royal double-headed eagle', emblem: 'File:Royal_Coat_of_arms_of_Serbia_(1882–1918).svg', ew: 0.42, eh: 0.54, fb: 'eagle' },
  { id: 'hi-me-k', name: 'Kingdom of Montenegro (1910)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#C6363C', '#4A90E2', '#FFFFFF'], desc: 'Montenegrin tricolour with Petrović-Njegoš eagle', emblem: 'File:Coat_of_arms_of_the_Kingdom_of_Montenegro.svg', ew: 0.4, eh: 0.5, fb: 'eagle' },
  { id: 'hi-ro-k', name: 'Kingdom of Romania (1881–1947)', region: 'Europe', kind: 'v', colors: ['#002B7F', '#FCD116', '#CE1126'], desc: 'Romanian vertical tricolour' },
  { id: 'hi-bg-k', name: 'Kingdom of Bulgaria (1878–1946)', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#00966E', '#D62612'], desc: 'White-green-red banner of the Tsardom of Bulgaria' },
  { id: 'hi-gr-k', name: 'Kingdom of Greece (1863–1924)', region: 'Europe', kind: 'cross', colors: ['#0D5EAF', '#FFFFFF'], desc: 'Land flag with crowned Greek cross' },
  { id: 'hi-dutch-rep', name: 'Dutch Republic (Prince’s Flag)', region: 'Europe', kind: 'h', colors: ['#FF7F00', '#FFFFFF', '#21468B'], desc: 'Oranje-Blanje-Bleu banner of the Eighty Years’ War' },
  { id: 'hi-batav', name: 'Batavian Republic (1795–1806)', region: 'Europe', kind: 'h', colors: ['#AE1C28', '#FFFFFF', '#21468B'], desc: 'Dutch sister republic with Maiden of Liberty canton', emblem: 'File:Flag_of_the_navy_of_the_Batavian_Republic.svg', localUrl: './emblems/batavian-canton.svg', ex: 0.1928, ey: 0.1686, ew: 0.5093, eh: 0.3056 },
  { id: 'hi-bavaria-k', name: 'Kingdom of Bavaria (1806–1918)', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#008AD2'], desc: 'White-and-blue Wittelsbach bicolour' },
  { id: 'hi-saxony-k', name: 'Kingdom of Saxony (1815–1918)', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#008000'], desc: 'White-over-green Saxon banner' },
  { id: 'hi-wurt-k', name: 'Kingdom of Württemberg', region: 'Europe', kind: 'h', colors: ['#000000', '#DD0000'], desc: 'Black-over-red Württemberg bicolour' },
  { id: 'hi-hanover', name: 'Kingdom of Hanover (1837–1866)', region: 'Europe', kind: 'h', colors: ['#FFCE00', '#FFFFFF'], desc: 'Gold-over-white Guelph banner' },
  { id: 'hi-baden', name: 'Grand Duchy of Baden', region: 'Europe', kind: 'h', colors: ['#FFCE00', '#DD0000', '#FFCE00'], desc: 'Yellow-red-yellow triband of Baden' },
  { id: 'hi-teut', name: 'Teutonic Order', region: 'Europe', kind: 'cross', colors: ['#FFFFFF', '#000000'], desc: 'Black cross on white mantle of the Teutonic Knights' },
  { id: 'hi-hosp', name: 'Knights Hospitaller (Malta)', region: 'Europe', kind: 'cross', colors: ['#C8102E', '#FFFFFF'], desc: 'White cross on crimson field of St John' },
  { id: 'hi-temp', name: 'Knights Templar (Beauseant)', region: 'Europe', kind: 'h', colors: ['#000000', '#FFFFFF'], desc: 'Black-over-white battle banner of the Templars' },
  { id: 'hi-normandy', name: 'Duchy of Normandy', region: 'Europe', kind: 'solid', colors: ['#C8102E'], desc: 'Two golden leopards on crimson field' },
  { id: 'hi-burgundy', name: 'Duchy of Burgundy', region: 'Europe', kind: 'solid', colors: ['#DA291C'], desc: 'Arms of the Valois Dukes of Burgundy', emblem: 'File:Flag_of_Bourgogne.svg', localUrl: './emblems/burgundy-arms.svg', ex: 0.5, ey: 0.5, ew: 1.5, eh: 1.0 },
  { id: 'hi-brittany', name: 'Duchy of Brittany (Kroaz Du)', region: 'Europe', kind: 'cross', colors: ['#FFFFFF', '#000000'], desc: 'Medieval black cross of Breton independence' },
  { id: 'hi-novgorod', name: 'Novgorod Republic', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#0038A8'], weights: [2, 1], desc: 'Medieval northern Russian merchant republic', emblem: 'File:Flag_of_Veliky_Novgorod.svg', localUrl: './emblems/novgorod-bears.svg', ex: 0.502, ey: 0.445, ew: 0.61, eh: 0.78 },
  { id: 'hi-tsar-ru', name: 'Tsardom of Russia (1696)', region: 'Europe', kind: 'h', colors: ['#FFFFFF', '#0039A6', '#D52B1E'], desc: 'Peter the Great merchant and naval tricolour' },
  { id: 'hi-cossack', name: 'Cossack Hetmanate', region: 'Europe', kind: 'solid', colors: ['#005BBB'], desc: 'Azure banner with golden Cossack musketeer', emblem: 'File:Flag_of_the_Cossack_Hetmanate.svg', localUrl: './emblems/cossack-musketeer.svg', ex: 0.359, ey: 0.5118, ew: 0.9414, eh: 0.8676 },
  { id: 'hi-kievan', name: 'Kievan Rus’ (Rurikid)', region: 'Europe', kind: 'solid', colors: ['#005BBB'], desc: 'Golden trident tamga of Volodymyr the Great', emblem: 'File:Coat_of_arms_of_Ukraine.svg', ew: 0.42, eh: 0.52, fb: 'shield' },
  { id: 'hi-rs-sr', name: 'SR Serbia (1947–1992)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#C6363C', '#0C4076', '#FFFFFF'], desc: 'Yugoslav constituent republic tricolour with gold-edged red star' },
  { id: 'hi-rs-fr', name: 'Russian SFSR (1954–1991)', region: 'Europe', ratio: [1, 2], kind: 'v', colors: ['#005BBB', '#CC0000'], weights: [1, 7], desc: 'Blue hoist stripe on red Soviet banner', emblem: 'File:Flag_of_the_Soviet_Union.svg', localUrl: './emblems/ussr-hammer-sickle.svg', ex: 0.28, ey: 0.313, ew: 0.2253, eh: 0.2253 },
  { id: 'hi-ua-sr', name: 'Ukrainian SSR (1949–1991)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#CC0000', '#005BBB'], weights: [2, 1], desc: 'Red over azure banner of Soviet Ukraine', emblem: 'File:Flag_of_the_Soviet_Union.svg', localUrl: './emblems/ussr-hammer-sickle.svg', ex: 0.167, ey: 0.313, ew: 0.2253, eh: 0.2253 },
  { id: 'hi-by-1918', name: 'Belarusian People’s Republic (1918)', region: 'Europe', ratio: [1, 2], kind: 'h', colors: ['#FFFFFF', '#CC0000', '#FFFFFF'], desc: 'White-red-white historical Belarusian banner' },
  { id: 'hi-ire-1916', name: 'Irish Republic (Sunburst / Harp)', region: 'Europe', kind: 'solid', colors: ['#006B3F'], desc: 'Green banner with golden Celtic harp', emblem: 'File:Flag_of_Leinster.svg', localUrl: './emblems/ireland-harp.svg', ex: 0.5009, ey: 0.5, ew: 0.5576, eh: 0.8522 },
  { id: 'hi-fiume', name: 'Free State of Fiume (1920–1924)', region: 'Europe', kind: 'h', colors: ['#800020', '#FFCE00', '#0038A8'], desc: 'Burgundy-gold-blue Adriatic city-state tricolour' },
  { id: 'hi-saar', name: 'Saar Protectorate (1947–1956)', region: 'Europe', kind: 'nordic', colors: ['#002395', '#FFFFFF'], fimb: '#ED2939', desc: 'Blue-red Nordic cross of post-war Saar' },
  { id: 'hi-danzig', name: 'Free City of Danzig (1920–1939)', region: 'Europe', kind: 'solid', colors: ['#C8102E'], desc: 'Crimson banner with crowned crosses', emblem: 'File:POL_Gdańsk_COA.svg', ex: 0.28, ey: 0.5, ew: 0.36, eh: 0.56, fb: 'crown' },
  { id: 'hi-helvetic', name: 'Helvetic Republic (1798–1803)', region: 'Europe', kind: 'h', colors: ['#008000', '#C8102E', '#FFCC00'], desc: 'Green-red-yellow Napoleonic sister republic in Switzerland' },

  // ===================== AMERICAS (40) =====================
  { id: 'hi-grand-union', name: 'Grand Union Flag (1775)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: 'First national flag of the United States', uj: true },
  { id: 'hi-betsy-ross', name: 'Betsy Ross Flag (1777)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: '13-star circle Revolutionary War US flag', stars: [13, 0, 0] },
  { id: 'hi-us-15', name: 'Star-Spangled Banner (15 Stars, 1795)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 15 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: '15-star, 15-stripe War of 1812 flag', stars: [15, 3, 5] },
  { id: 'hi-us-20', name: 'United States (20 Stars, 1818)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: 'Returned to 13 stripes with 20 stars', stars: [20, 4, 5] },
  { id: 'hi-us-34', name: 'United States (34 Stars, 1861)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: 'Civil War Union flag', stars: [34, 5, 7] },
  { id: 'hi-us-48', name: 'United States (48 Stars, 1912)', region: 'Americas', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: 'World Wars era 6×8 star field', stars: [48, 6, 8] },
  { id: 'hi-gadsden', name: 'Gadsden Flag (1775)', region: 'Americas', kind: 'solid', colors: ['#FFD700'], desc: 'Yellow Revolutionary coiled rattlesnake banner', emblem: 'File:Gadsden_flag.svg', localUrl: './emblems/gadsden-snake.svg', ex: 0.5, ey: 0.491, ew: 1.008, eh: 0.792 },
  { id: 'hi-texas-rep', name: 'Republic of Texas (Burnet 1836)', region: 'Americas', kind: 'solid', colors: ['#002868'], desc: 'Original Lone Star blue banner of Texas' },
  { id: 'hi-ca-1846', name: 'California Bear Flag (1846)', region: 'Americas', kind: 'h', colors: ['#FFFFFF', '#B71234'], weights: [5, 1], desc: 'First California Republic banner', emblem: 'File:Bear_of_California.svg', localUrl: './emblems/california-bear.svg', ex: 0.5, ey: 0.44, ew: 0.76, eh: 0.38 },
  { id: 'hi-vermont-rep', name: 'Vermont Republic (1777–1791)', region: 'Americas', kind: 'solid', colors: ['#006B3F'], desc: 'Green Mountain Boys banner with 13 stars', stars: [13, 3, 5] },
  { id: 'hi-west-fl', name: 'Republic of West Florida (1810)', region: 'Americas', kind: 'solid', colors: ['#3B6EA5'], desc: 'Bonnie Blue star banner of 1810' },
  { id: 'hi-rio-grande', name: 'Republic of the Rio Grande (1840)', region: 'Americas', kind: 'h', colors: ['#FFFFFF', '#000000'], desc: 'Red hoist bar with three stars beside white-black fly' },
  { id: 'hi-ca-ensign', name: 'Canadian Red Ensign (1957–1965)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#C8102E'], desc: 'Red Ensign with Canadian coat of arms shield', uj: true, emblem: 'File:Coat_of_arms_of_Canada.svg', ex: 0.75, ey: 0.5, ew: 0.4, eh: 0.48 },
  { id: 'hi-nfld-dom', name: 'Dominion of Newfoundland (1904)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'Blue Ensign with Newfoundland badge', uj: true, emblem: 'File:Coat_of_arms_of_Newfoundland_and_Labrador.svg', ex: 0.75, ey: 0.5, ew: 0.38, eh: 0.46 },
  { id: 'hi-new-fr', name: 'New France (Royal Banner)', region: 'Americas', kind: 'solid', colors: ['#FFFFFF'], desc: 'Three golden fleur-de-lis on white royal field', emblem: 'File:Arms_of_the_Kingdom_of_France.svg', ew: 0.48, eh: 0.56 },
  { id: 'hi-mx-emp1', name: 'First Mexican Empire (1821–1823)', region: 'Americas', ratio: [4, 7], kind: 'v', colors: ['#006847', '#FFFFFF', '#CE1126'], desc: 'Tricolour with crowned Imperial Mexican eagle', emblem: 'File:Coat_of_arms_of_Mexico_(1821-1823).svg', ew: 0.42, eh: 0.48 },
  { id: 'hi-mx-emp2', name: 'Second Mexican Empire (1864–1867)', region: 'Americas', ratio: [4, 7], kind: 'v', colors: ['#006847', '#FFFFFF', '#CE1126'], desc: 'Maximilian Habsburg-era Mexican tricolour', emblem: 'File:Coat_of_arms_of_Mexico_(1864–1867).svg', ew: 0.42, eh: 0.48 },
  { id: 'hi-yucatan', name: 'Republic of Yucatán (1841)', region: 'Americas', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#CE1126'], desc: 'Red-white-red with green hoist bar and five stars' },
  { id: 'hi-frca', name: 'Federal Republic of Central America', region: 'Americas', kind: 'h', colors: ['#0067C6', '#FFFFFF', '#0067C6'], desc: 'Origin of Central American blue-white-blue flags', emblem: 'File:Coat_of_arms_of_the_Federal_Republic_of_Central_America.svg', ew: 0.34, eh: 0.34, fb: 'circle' },
  { id: 'hi-gran-col', name: 'Gran Colombia (1821–1831)', region: 'Americas', kind: 'h', colors: ['#FCD116', '#003893', '#CE1126'], weights: [2, 1, 1], desc: 'Bolívar’s union of Colombia, Venezuela, Ecuador, and Panama', emblem: 'File:Coat_of_arms_of_Gran_Colombia_(1821).svg', ew: 0.36, eh: 0.38, fb: 'shield' },
  { id: 'hi-peru-bol', name: 'Peru–Bolivian Confederation', region: 'Americas', kind: 'solid', colors: ['#C8102E'], desc: 'Crimson confederation flag (1836–1839)', emblem: 'File:Flag_of_the_Peru-Bolivian_Confederation.svg', localUrl: './emblems/peru-bolivia-arms.svg', ex: 0.5069, ey: 0.5048, ew: 0.577, eh: 0.5256 },
  { id: 'hi-br-emp', name: 'Empire of Brazil (1822–1889)', region: 'Americas', ratio: [7, 10], kind: 'solid', colors: ['#009739'], desc: 'Green and gold diamond with Imperial Arms of Brazil', emblem: 'File:Flag_of_Brazil_(1870–1889).svg', localUrl: './emblems/brazil-empire-arms.svg', ex: 0.5, ey: 0.5, ew: 1.5498, eh: 1 },
  { id: 'hi-ar-conf', name: 'Argentine Confederation (1835)', region: 'Americas', ratio: [5, 8], kind: 'h', colors: ['#003893', '#FFFFFF', '#003893'], desc: 'Dark blue Rosas confederation banner with red sun', emblem: 'File:Sol_de_Mayo-Bandera_de_Argentina.svg', ew: 0.3, eh: 0.3, fb: 'star', fc: '#DA121A' },
  { id: 'hi-patria-v', name: 'Chile (Patria Vieja 1812)', region: 'Americas', kind: 'h', colors: ['#0039A6', '#FFFFFF', '#FFCE00'], desc: 'Blue-white-yellow first flag of independent Chile' },
  { id: 'hi-cisplat', name: 'Cisplatina Province (1821)', region: 'Americas', kind: 'h', colors: ['#007A33', '#FFFFFF', '#007A33'], desc: 'Portuguese/Brazilian province in modern Uruguay' },
  { id: 'hi-artigas', name: 'League of Free Peoples (Artigas)', region: 'Americas', kind: 'h', colors: ['#0038A8', '#FFFFFF', '#0038A8'], desc: 'Blue-white-blue with red Federalist diagonal bend' },
  { id: 'hi-pe-1821', name: 'Protectorate of Peru (San Martín)', region: 'Americas', kind: 'bend', colors: ['#D91023', '#FFFFFF'], desc: 'First diagonal red-white banner of Peru (1821)' },
  { id: 'hi-co-1861', name: 'United States of Colombia (1861)', region: 'Americas', kind: 'h', colors: ['#FCD116', '#003893', '#CE1126'], weights: [2, 1, 1], desc: 'Federal Colombian tricolour' },
  { id: 'hi-ht-1804', name: 'First Empire of Haiti (1804)', region: 'Americas', kind: 'v', colors: ['#000000', '#D21034'], desc: 'Black and red revolutionary Haitian flag' },
  { id: 'hi-pr-lares', name: 'Grito de Lares (1868)', region: 'Americas', kind: 'cross', colors: ['#0038A8', '#FFFFFF'], desc: 'Revolutionary banner of Puerto Rico' },
  { id: 'hi-wi-fed', name: 'West Indies Federation (1958–1962)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#002B7F'], desc: 'Wavy blue sea lines with golden Caribbean sun' },
  { id: 'hi-br-gui', name: 'British Guiana (1955–1966)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'Blue Ensign with sailing ship colony badge', uj: true, emblem: 'File:Flag_of_British_Guiana_(1955–1966).svg', localUrl: './emblems/british-guiana-badge.svg', ex: 0.75, ey: 0.5081, ew: 0.3285, eh: 0.4115 },
  { id: 'hi-br-hond', name: 'British Honduras (1919–1981)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'Blue Ensign with colonial Belize badge', uj: true, emblem: 'File:Coat_of_arms_of_Belize.svg', ex: 0.75, ey: 0.5, ew: 0.36, eh: 0.44, fb: 'shield' },
  { id: 'hi-dutch-ant', name: 'Netherlands Antilles (1986–2010)', region: 'Americas', kind: 'h', colors: ['#FFFFFF', '#012A87', '#FFFFFF'], desc: 'White banner with crossed red-blue bands and five stars' },
  { id: 'hi-pan-canal', name: 'Panama Canal Zone', region: 'Americas', kind: 'solid', colors: ['#002868'], desc: 'Blue field with Canal Zone seal' },
  { id: 'hi-acadia', name: 'Acadia (1884)', region: 'Americas', kind: 'v', colors: ['#002395', '#FFFFFF', '#ED2939'], desc: 'French tricolour with golden Stella Maris star' },
  { id: 'hi-tahuant', name: 'Wiphala (Andean Heritage)', region: 'Americas', ratio: [1, 1], kind: 'q', colors: ['#FF0000', '#FFA500', '#FFFF00', '#008000'], desc: 'Co-official checkered banner of Andean peoples', emblem: 'File:Banner_of_the_Qulla_Suyu.svg', ew: 1.0, eh: 1.0, fb: 'shield' },
  { id: 'hi-mapuche', name: 'Mapuche (Wenufoye)', region: 'Americas', kind: 'h', colors: ['#0066CC', '#008000', '#CC0000'], desc: 'Contemporary heritage banner of the Mapuche nation' },
  { id: 'hi-iroq', name: 'Haudenosaunee (Iroquois Confederacy)', region: 'Americas', ratio: [1, 2], kind: 'solid', colors: ['#4B0082'], desc: 'Purple wampum belt banner of the Five Nations', emblem: 'File:Flag_of_the_Iroquois_Confederacy.svg', localUrl: './emblems/iroquois-belt.svg', ex: 0.5, ey: 0.5, ew: 1.6667, eh: 1 },
  { id: 'hi-cree-metis', name: 'Métis Nation (Infinity Flag)', region: 'Americas', kind: 'solid', colors: ['#0038A8'], desc: 'Blue banner with white infinity symbol (1816)' },

  // ===================== ASIA (34) =====================
  { id: 'hi-roc-1912', name: 'Republic of China (Five Races 1912)', region: 'Asia', kind: 'h', colors: ['#DE2910', '#FFDE00', '#0038A8', '#FFFFFF', '#000000'], desc: 'Beiyang five-striped tricolour (1912–1928)' },
  { id: 'hi-manch', name: 'Manchukuo (1932–1945)', region: 'Asia', kind: 'solid', colors: ['#FFDE00'], desc: 'Yellow field with four-striped canton' },
  { id: 'hi-toku', name: 'Tokugawa Shogunate (1854)', region: 'Asia', kind: 'h', colors: ['#FFFFFF', '#000000', '#FFFFFF'], desc: 'White-black-white merchant ensign of Edo Japan' },
  { id: 'hi-joseon', name: 'Joseon Dynasty (Royal Banner)', region: 'Asia', kind: 'solid', colors: ['#FFFFFF'], desc: 'Early Taegeukgi banner of late Joseon Korea', emblem: 'File:Flag_of_Korea_(1882–1910).svg', localUrl: './emblems/joseon-taegeuk.svg', ex: 0.4939, ey: 0.5049, ew: 1.0854, eh: 0.8067 },
  { id: 'hi-ryukyu', name: 'Ryukyu Kingdom', region: 'Asia', kind: 'solid', colors: ['#002868'], desc: 'Three-swirl Mitsudomoe royal banner', emblem: 'File:Mitsudomoe.svg', ew: 0.56, eh: 0.56, fb: 'circle', fc: '#FFFFFF' },
  { id: 'hi-siam', name: 'Kingdom of Siam (White Elephant)', region: 'Asia', kind: 'solid', colors: ['#C8102E'], desc: 'Crimson field with white royal elephant (1855–1916)', emblem: 'File:Flag_of_Siam_(1855).svg', localUrl: './emblems/siam-elephant.svg', ex: 0.4998, ey: 0.5002, ew: 0.999, eh: 0.632 },
  { id: 'hi-khmer', name: 'Khmer Republic (1970–1975)', region: 'Asia', kind: 'solid', colors: ['#002868'], desc: 'Blue field with Angkor red canton and three stars' },
  { id: 'hi-s-viet', name: 'South Vietnam (1955–1975)', region: 'Asia', kind: 'h', colors: ['#FFDE00', '#DA251D', '#FFDE00', '#DA251D', '#FFDE00', '#DA251D', '#FFDE00'], weights: [4, 1, 1, 1, 1, 1, 4], desc: 'Golden field with three crimson stripes' },
  { id: 'hi-raj', name: 'British Raj (Star of India)', region: 'Asia', ratio: [1, 2], kind: 'solid', colors: ['#CF142B'], desc: 'Red Ensign with Star of India emblem', uj: true, emblem: 'File:British_Raj_Red_Ensign.svg', localUrl: './emblems/star-of-india-badge.svg', ex: 0.75, ey: 0.5, ew: 0.515, eh: 0.515 },
  { id: 'hi-sikh', name: 'Sikh Empire (1799–1849)', region: 'Asia', kind: 'solid', colors: ['#FF9933'], desc: 'Saffron banner with Khanda emblem', emblem: 'File:Khanda.svg', ew: 0.46, eh: 0.54, fb: 'shield' },
  { id: 'hi-maratha', name: 'Maratha Empire (Bhagwa Dhwaj)', region: 'Asia', cut: 'swallowtail', kind: 'solid', colors: ['#FF7700'], desc: 'Swallowtail saffron pennant of the Marathas' },
  { id: 'hi-afg-k', name: 'Kingdom of Afghanistan (1930–1973)', region: 'Asia', kind: 'v', colors: ['#000000', '#BF0000', '#007A36'], desc: 'Royal Afghan tricolour with emblem', emblem: 'File:Emblem_of_Afghanistan.svg', ew: 0.42, eh: 0.46, fb: 'circle', fc: '#FFFFFF' },
  { id: 'hi-sikkim', name: 'Kingdom of Sikkim (1877–1975)', region: 'Asia', kind: 'border', colors: ['#FFFFFF', '#CC0000'], desc: 'Red-bordered white banner with golden khorlo wheel', emblem: 'File:Dharmacakra.svg', ew: 0.42, eh: 0.42, fb: 'circle' },
  { id: 'hi-sarawak', name: 'Kingdom of Sarawak (1870–1946)', region: 'Asia', kind: 'cross', colors: ['#FFCC00', '#000000'], desc: 'White Rajahs black-red cross on yellow field' },
  { id: 'hi-majapahit', name: 'Majapahit Empire (Gula Kelapa)', region: 'Asia', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF', '#CE1126', '#FFFFFF', '#CE1126'], desc: 'Nine alternating red-white banners of Majapahit' },
  { id: 'hi-ph-1898', name: 'First Philippine Republic (1898)', region: 'Asia', ratio: [1, 2], kind: 'chev', colors: ['#FFFFFF', '#0038A8', '#CE1126'], desc: 'Original revolutionary sun flag', emblem: 'File:Flag_of_the_Philippines.svg', localUrl: './emblems/philippines-sun.svg', ex: 0.1556, ey: 0.5, ew: 0.6114, eh: 0.6114 },
  { id: 'hi-burma-k', name: 'Konbaung Dynasty (Burma)', region: 'Asia', cut: 'swallowtail-tongue', bg: 'transparent', kind: 'solid', colors: ['#FFFFFF'], desc: 'White triple-tailed banner with Burmese peacock on red disc', emblem: 'File:Flag_of_Burma_(1943–1945).svg', localUrl: './emblems/burma-peacock.svg', ex: 0.38, ey: 0.5, ew: 0.58, eh: 0.56 },
  { id: 'hi-burma-1943', name: 'State of Burma (1943–1945)', region: 'Asia', kind: 'h', colors: ['#FECB00', '#009E49', '#DA291C'], desc: 'Yellow, green, and red tricolour with Burmese peacock on white disc', emblem: 'File:Flag_of_Burma_(1943–1945).svg', localUrl: './emblems/burma-peacock.svg', ex: 0.5, ey: 0.5, ew: 0.58, eh: 0.56 },
  { id: 'hi-tuva', name: 'Tannu Tuva (1943–1944)', region: 'Asia', ratio: [1, 2], kind: 'solid', colors: ['#CC0000'], desc: 'Crimson banner with golden hammer and sickle' },
  { id: 'hi-my-1950', name: 'Federation of Malaya (1950–1963)', region: 'Asia', ratio: [1, 2], kind: 'h', colors: Array.from({ length: 11 }, (_, i) => (i % 2 === 0 ? '#CC0001' : '#FFFFFF')), desc: '11-stripe predecessor of Malaysia' },
  { id: 'hi-ceylon', name: 'Dominion of Ceylon (1948–1972)', region: 'Asia', ratio: [1, 2], kind: 'solid', colors: ['#8D153A'], desc: 'Maroon lion banner of Ceylon', emblem: 'File:Flag_of_Sri_Lanka.svg', localUrl: './emblems/sri-lanka-lion.svg', ex: 0.6533, ey: 0.5, ew: 1.1707, eh: 0.784 },
  { id: 'hi-sing-col', name: 'Straits Settlements / Colony of Singapore', region: 'Asia', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'Blue Ensign with Straits badge', uj: true },
  { id: 'hi-hk-col', name: 'British Hong Kong (1959–1997)', region: 'Asia', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'Blue Ensign with Colonial Arms of Hong Kong', uj: true, emblem: 'File:Coat_of_arms_of_Hong_Kong_(1959–1997).svg', ex: 0.75, ey: 0.5, ew: 0.42, eh: 0.48, fb: 'shield' },
  { id: 'hi-mac-pt', name: 'Portuguese Macau (1910–1999)', region: 'Asia', kind: 'solid', colors: ['#0066CC'], desc: 'Blue colonial banner of Portuguese Macau' },
  { id: 'hi-arm-1918', name: 'First Republic of Armenia (1918)', region: 'Asia', ratio: [1, 2], kind: 'h', colors: ['#D90012', '#0033A0', '#F2A800'], desc: 'Original red-blue-apricot banner' },
  { id: 'hi-geo-1918', name: 'Democratic Republic of Georgia (1918)', region: 'Asia', kind: 'solid', colors: ['#8B0000'], desc: 'Wine-red banner with black-white canton' },
  { id: 'hi-cilicia', name: 'Armenian Kingdom of Cilicia', region: 'Asia', kind: 'solid', colors: ['#FFFFFF'], desc: 'Medieval Rubid/Lusignan crimson lion banner', emblem: 'File:Coat_of_arms_of_the_Armenian_Kingdom_of_Cilicia.svg', ew: 0.52, eh: 0.6, fb: 'lion' },
  { id: 'hi-taiwan-rep', name: 'Republic of Formosa (1895)', region: 'Asia', kind: 'solid', colors: ['#002868'], desc: 'Blue banner with golden tiger', emblem: 'File:Flag_of_the_Republic_of_Formosa_(1895).svg', localUrl: './emblems/formosa-tiger.svg', ex: 0.5, ey: 0.5, ew: 0.9866, eh: 0.9324 },
  { id: 'hi-taiwan-jp', name: 'Japanese Formosa (Civil)', region: 'Asia', kind: 'solid', colors: ['#FFFFFF'], desc: 'Sun disc banner of 1895–1945 Taiwan' },
  { id: 'hi-koryo', name: 'Goryeo Dynasty', region: 'Asia', kind: 'solid', colors: ['#D90012'], desc: 'Historical Korean phoenix banner' },
  { id: 'hi-nguyen', name: 'Nguyễn Dynasty (Vietnam)', region: 'Asia', kind: 'solid', colors: ['#FFDE00'], desc: 'Imperial yellow banner of Huế court' },
  { id: 'hi-bukhara', name: 'Emirate of Bukhara (1920)', region: 'Asia', kind: 'solid', colors: ['#008000'], desc: 'Green banner with golden crescent and hand' },
  { id: 'hi-khiva', name: 'Khanate of Khiva (1917)', region: 'Asia', kind: 'solid', colors: ['#008000'], desc: 'Green silk banner of Khiva' },
  { id: 'hi-kaz-khan', name: 'Kazakh Khanate (Alash Orda)', region: 'Asia', kind: 'solid', colors: ['#CE1126'], desc: 'Steppe banner of early 20th-century Kazakhstan' },
  { id: 'hi-nep-old', name: 'Kingdom of Nepal (1928–1962)', region: 'Asia', ratio: [122, 100], cut: 'double-pennant', bg: 'transparent', kind: 'border', colors: ['#DC143C', '#003893'], desc: 'Double-pennant banner with stylized sun/moon faces' },

  // ===================== AFRICA & MENA (30) =====================
  { id: 'hi-abbasid', name: 'Abbasid Caliphate', region: 'Africa & MENA', kind: 'solid', colors: ['#000000'], desc: 'Black Standard (al-Rāyat as-Sawdā) of Baghdad' },
  { id: 'hi-umayyad', name: 'Umayyad Caliphate', region: 'Africa & MENA', kind: 'solid', colors: ['#FFFFFF'], desc: 'White banner of the Umayyad dynasty of Damascus' },
  { id: 'hi-fatimid', name: 'Fatimid Caliphate', region: 'Africa & MENA', kind: 'solid', colors: ['#006B3F'], desc: 'Emerald green standard of Fatimid Cairo' },
  { id: 'hi-ayyubid', name: 'Ayyubid Dynasty (Saladin)', region: 'Africa & MENA', kind: 'solid', colors: ['#FFCE00'], desc: 'Golden standard of Saladin’s sultanate' },
  { id: 'hi-mamluk', name: 'Mamluk Sultanate', region: 'Africa & MENA', cut: 'swallowtail', kind: 'solid', colors: ['#FFD700'], desc: 'Golden swallowtail standard of Mamluk Egypt' },
  { id: 'hi-safavid', name: 'Safavid Persia (1576–1732)', region: 'Africa & MENA', kind: 'solid', colors: ['#006B3F'], desc: 'Green standard with golden Lion and Sun', emblem: 'File:Lion_and_Sun_Emblem_of_Iran.svg', ew: 0.54, eh: 0.46, fb: 'lion' },
  { id: 'hi-qajar', name: 'Qajar Iran (1907–1925)', region: 'Africa & MENA', ratio: [1, 3], kind: 'h', colors: ['#66CC99', '#FFFFFF', '#F06464'], desc: 'Pale tricolour with Lion and Sun', emblem: 'File:Lion_and_Sun_Emblem_of_Iran.svg', ew: 0.5, eh: 0.44, fb: 'lion' },
  { id: 'hi-pahlavi', name: 'Imperial State of Iran (Pahlavi)', region: 'Africa & MENA', ratio: [4, 7], kind: 'h', colors: ['#239F40', '#FFFFFF', '#DA0000'], desc: 'Tricolour with crowned Lion and Sun', emblem: 'File:Lion_and_Sun_Emblem_of_Iran.svg', ew: 0.46, eh: 0.4, fb: 'lion' },
  { id: 'hi-eg-k', name: 'Kingdom of Egypt (1922–1952)', region: 'Africa & MENA', kind: 'solid', colors: ['#006233'], desc: 'Green field with white crescent and three stars' },
  { id: 'hi-uar', name: 'United Arab Republic (1958–1971)', region: 'Africa & MENA', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#000000'], desc: 'Red-white-black tricolour with two green stars' },
  { id: 'hi-iq-k', name: 'Kingdom of Iraq (1924–1958)', region: 'Africa & MENA', ratio: [1, 2], kind: 'chev', colors: ['#CE1126', '#000000', '#FFFFFF', '#007A3D'], desc: 'Hashemite banner with two seven-point stars' },
  { id: 'hi-arab-rev', name: 'Arab Revolt (1916)', region: 'Africa & MENA', kind: 'chev', colors: ['#CE1126', '#000000', '#007A3D', '#FFFFFF'], desc: 'Origin of the modern Pan-Arab colour scheme' },
  { id: 'hi-hejaz', name: 'Kingdom of Hejaz (1920–1926)', region: 'Africa & MENA', kind: 'chev', colors: ['#CE1126', '#000000', '#FFFFFF', '#007A3D'], desc: 'Hashemite Kingdom of the Hejaz' },
  { id: 'hi-ly-k', name: 'Kingdom of Libya (1951–1969)', region: 'Africa & MENA', ratio: [1, 2], kind: 'h', colors: ['#E70013', '#000000', '#239E46'], weights: [1, 2, 1], desc: 'Senussi-era banner (restored in 2011)' },
  { id: 'hi-et-emp', name: 'Ethiopian Empire (1897–1974)', region: 'Africa & MENA', kind: 'h', colors: ['#078930', '#FCDD09', '#DA121A'], desc: 'Imperial tricolour with Lion of Judah', emblem: 'File:Flag_of_Ethiopia_(1897–1974).svg', localUrl: './emblems/ethiopia-emp-lion.svg', ex: 0.5, ey: 0.4645, ew: 0.5287, eh: 0.431 },
  { id: 'hi-mali-emp', name: 'Mali Empire (Reconstructed)', region: 'Africa & MENA', kind: 'solid', colors: ['#FFFFFF'], desc: 'Mali Federation kanaga emblem banner', emblem: 'File:Flag_of_Mali_(1959–1961).svg', localUrl: './emblems/mali-kanaga.svg', ex: 0.5, ey: 0.5417, ew: 0.3489, eh: 0.6656 },
  { id: 'hi-kongo', name: 'Kingdom of Kongo (17th c.)', region: 'Africa & MENA', kind: 'solid', colors: ['#FFFFFF'], desc: 'White banner with centered red cross (X) of the Kingdom of Kongo' },
  { id: 'hi-ashanti', name: 'Ashanti Empire', region: 'Africa & MENA', kind: 'h', colors: ['#FACC15', '#000000', '#006B3F'], desc: 'Gold, black, and green banner of Kumasi' },
  { id: 'hi-zulu', name: 'Kingdom of the Zulu (Reconstructed)', region: 'Africa & MENA', kind: 'h', colors: ['#000000', '#CC0000', '#FFFFFF'], desc: 'Traditional Nguni shield colour bands' },
  { id: 'hi-zanzibar-s', name: 'Sultanate of Zanzibar (1896–1963)', region: 'Africa & MENA', kind: 'solid', colors: ['#CC0000'], desc: 'Plain crimson banner of the Busaidi sultans' },
  { id: 'hi-transvaal', name: 'South African Republic (Transvaal)', region: 'Africa & MENA', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#0038A8'], desc: 'Vierkleur with green vertical hoist stripe' },
  { id: 'hi-ofs', name: 'Orange Free State (1857–1902)', region: 'Africa & MENA', kind: 'h', colors: ['#FFFFFF', '#FF7F00', '#FFFFFF', '#FF7F00', '#FFFFFF', '#FF7F00', '#FFFFFF'], desc: 'Seven stripes with Dutch tricolour canton' },
  { id: 'hi-sa-union', name: 'Union of South Africa (1928–1994)', region: 'Africa & MENA', kind: 'h', colors: ['#FF7F00', '#FFFFFF', '#002395'], desc: 'Oranje-Blanje-Blou historical banner' },
  { id: 'hi-rhodesia', name: 'Rhodesia (1968–1979)', region: 'Africa & MENA', ratio: [1, 2], kind: 'v', colors: ['#006B3F', '#FFFFFF', '#006B3F'], desc: 'Green-white-green pale with Rhodesian arms', emblem: 'File:Coat_of_arms_of_Rhodesia.svg', ew: 0.36, eh: 0.44, fb: 'shield' },
  { id: 'hi-katanga', name: 'State of Katanga (1960–1963)', region: 'Africa & MENA', kind: 'sinister', colors: ['#CE1126', '#FFFFFF', '#008000'], desc: 'Red-white-green banner with three Katanga crosses', emblem: 'File:Flag_of_Katanga.svg', localUrl: './emblems/katanga-crosses.svg', ex: 0.743, ey: 0.7, ew: 0.512, eh: 0.412 },
  { id: 'hi-biafra', name: 'Republic of Biafra (1967–1970)', region: 'Africa & MENA', kind: 'h', colors: ['#CE1126', '#000000', '#006B3F'], desc: 'Pan-African tricolour with golden rising half-sun and bar', emblem: 'File:Flag_of_Biafra.svg', localUrl: './emblems/biafra-sun.svg', ex: 0.4994, ey: 0.4892, ew: 0.4045, eh: 0.2311 },
  { id: 'hi-zaire', name: 'Zaire (1971–1997)', region: 'Africa & MENA', kind: 'solid', colors: ['#009E49'], desc: 'Green field with yellow disc and flaming torch', emblem: 'File:Flag_of_Zaire_(1971–1997).svg', localUrl: './emblems/zaire-torch.svg', ex: 0.5, ey: 0.5, ew: 0.5325, eh: 0.5324 },
  { id: 'hi-dh', name: 'French Dahomey / Early Benin', region: 'Africa & MENA', kind: 'h', colors: ['#FCD116', '#E8112D'], desc: 'Vertical green hoist stripe on gold/red' },
  { id: 'hi-up-volta', name: 'Upper Volta (1959–1984)', region: 'Africa & MENA', kind: 'h', colors: ['#000000', '#FFFFFF', '#CE1126'], desc: 'Black, white, and red stripes of the three Volta rivers' },
  { id: 'hi-car-emp', name: 'Central African Empire (1976–1979)', region: 'Africa & MENA', kind: 'h', colors: ['#003082', '#FFFFFF', '#289728', '#FFCE00'], desc: 'Imperial banner of Bokassa I' },

  // ===================== OCEANIA & MARITIME (14) =====================
  { id: 'hi-hawaii-k', name: 'Kingdom of Hawaii (Kanaka Maoli)', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'h', colors: ['#FFFFFF', '#C8102E', '#012169', '#FFFFFF', '#C8102E', '#012169', '#FFFFFF', '#C8102E'], desc: 'Eight-island royal ensign of Kamehameha', uj: true },
  { id: 'hi-tahiti', name: 'Kingdom of Tahiti (1822–1880)', region: 'Oceania & Maritime', kind: 'h', colors: ['#CE1126', '#FFFFFF', '#CE1126'], desc: 'Red-white-red royal banner of Queen Pōmare IV' },
  { id: 'hi-fiji-k', name: 'Kingdom of Fiji (1871–1874)', region: 'Oceania & Maritime', kind: 'v', colors: ['#FFFFFF', '#68BFE5'], desc: 'White-and-blue royal banner of Cakobau' },
  { id: 'hi-nz-tribes', name: 'United Tribes of New Zealand (1834)', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'cross', colors: ['#FFFFFF', '#C8102E'], desc: 'First flag of New Zealand chosen by Māori chiefs' },
  { id: 'hi-eureka', name: 'Eureka Flag (Australia 1854)', region: 'Oceania & Maritime', ratio: [2, 3], kind: 'cross', colors: ['#003399', '#FFFFFF'], desc: 'Southern Cross stockade rebellion banner' },
  { id: 'hi-aus-fed', name: 'Australian Federation Flag (1830s)', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'cross', colors: ['#FFFFFF', '#002868'], desc: 'Five stars on blue St George cross', uj: true },
  { id: 'hi-gilbert', name: 'Gilbert and Ellice Islands', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'solid', colors: ['#012169'], desc: 'British Pacific colony ensign', uj: true },
  { id: 'hi-voc', name: 'Dutch East India Company (VOC)', region: 'Oceania & Maritime', kind: 'h', colors: ['#FF7F00', '#FFFFFF', '#21468B'], desc: 'Orange-white-blue maritime trading flag (1602–1799)', emblem: 'File:Flag_of_the_Dutch_East_India_Company.svg', localUrl: './emblems/voc-logo.svg', ex: 0.5, ey: 0.5, ew: 0.3072, eh: 0.2553 },
  { id: 'hi-eic', name: 'British East India Company (1801)', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#CE1126' : '#FFFFFF')), desc: '13-stripe maritime ensign of the EIC', uj: true },
  { id: 'hi-hanse', name: 'Hanseatic League (Lübeck)', region: 'Oceania & Maritime', kind: 'h', colors: ['#FFFFFF', '#C8102E'], desc: 'Medieval Baltic trading confederation pennant' },
  { id: 'hi-jolly', name: 'Jolly Roger (Calico Jack)', region: 'Oceania & Maritime', kind: 'solid', colors: ['#000000'], desc: 'Black ensign with skull and crossed cutlasses', emblem: 'File:Pirate_Flag_of_Jack_Rackham.svg', localUrl: './emblems/jolly-roger-rackham.svg', ex: 0.5, ey: 0.5, ew: 0.951, eh: 0.7017 },
  { id: 'hi-white-ens', name: 'British White Ensign (Royal Navy)', region: 'Oceania & Maritime', ratio: [1, 2], kind: 'cross', colors: ['#FFFFFF', '#C8102E'], desc: 'St George cross with Union Jack canton', uj: true },
  { id: 'hi-us-navy', name: 'First Navy Jack (US 1775)', region: 'Oceania & Maritime', ratio: [10, 19], kind: 'h', colors: Array.from({ length: 13 }, (_, i) => (i % 2 === 0 ? '#B22234' : '#FFFFFF')), desc: '13 stripes with rattlesnake emblem', emblem: 'File:Naval_jack_of_the_United_States.svg', localUrl: './emblems/first-navy-jack-snake.svg', ex: 0.4751, ey: 0.5483, ew: 1.5111, eh: 0.7776 },
  { id: 'hi-samoa-ger', name: 'German Samoa (Proposed 1914)', region: 'Oceania & Maritime', ratio: [2, 3], kind: 'h', colors: ['#000000', '#FFFFFF', '#DD0000'], desc: 'Imperial German colonial tricolour' },
];

export const HISTORICAL_PRESETS: FlagPreset[] = DEFS.map(buildHist);
