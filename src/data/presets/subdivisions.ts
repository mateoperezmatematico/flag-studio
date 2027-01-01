import type { FlagLayer, FlagPreset } from '../../types/flag';
import {
  bend,
  borderDiv,
  buildStarCircleSvg,
  buildSouthernCrossSvg,
  cantonDiv,
  charge,
  chevron,
  crescent,
  diamond,
  disc,
  hStripes,
  makePreset,
  pattern,
  quarterly,
  rays,
  sCross,
  saltire,
  shape,
  solid,
  star,
  svgLayer,
  textLayer,
  unionJackCanton,
  vStripes,
  wavy,
} from './builder';

// Exact auto-cropped getBBox metrics relative to each original Wikimedia flag viewBox
const LOCAL_EMBLEM_METRICS: Record<string, { x: number; y: number; w: number; h: number }> = {
  './emblems/act-arms.svg': { x: 0.6843, y: 0.4963, w: 0.6524, h: 0.4446 },
  './emblems/alberta-shield.svg': { x: 0.5062, y: 0.5, w: 0.5571, h: 0.6516 },
  './emblems/apulia-emblem.svg': { x: 0.5, y: 0.5, w: 0.9481, h: 1 },
  './emblems/arkansas-diamond.svg': { x: 0.5, y: 0.5, w: 1.28, h: 0.8633 },
  './emblems/asturias-cross.svg': { x: 0.3333, y: 0.5, w: 0.5393, h: 0.6827 },
  './emblems/bc-crown.svg': { x: 0.5001, y: 0.2113, w: 0.2504, h: 0.1347 },
  './emblems/bc-sun.svg': { x: 0.5, y: 0.7117, w: 1.6667, h: 0.5766 },
  './emblems/berlin-bear.svg': { x: 0.4196, y: 0.5, w: 0.3551, h: 0.5804 },
  './emblems/california-bear.svg': { x: 0.5, y: 0.43, w: 0.76, h: 0.38 },
  './emblems/castile-leon-charges.svg': { x: 0.4995, y: 0.4988, w: 0.9246, h: 0.8963 },
  './emblems/fvg-eagle.svg': { x: 0.4861, y: 0.4742, w: 0.597, h: 0.7734 },
  './emblems/georgia-us-emblem.svg': { x: 0.2077, y: 0.3117, w: 0.3634, h: 0.3535 },
  './emblems/hamburg-castle.svg': { x: 0.5, y: 0.483, w: 0.5539, h: 0.752 },
  './emblems/indiana-torch.svg': { x: 0.5, y: 0.4946, w: 0.9, h: 0.8984 },
  './emblems/la-rioja-escudo.svg': { x: 0.5, y: 0.4997, w: 0.3031, h: 0.5178 },
  './emblems/lazio-emblem.svg': { x: 0.5, y: 0.4601, w: 1.1374, h: 0.9202 },
  './emblems/lombardy-rosa.svg': { x: 0.5, y: 0.5, w: 1.0397, h: 1 },
  './emblems/manitoba-shield.svg': { x: 0.7493, y: 0.5, w: 0.3687, h: 0.441 },
  './emblems/mississippi-magnolia.svg': { x: 0.5, y: 0.5004, w: 0.6989, h: 0.6971 },
  './emblems/murcia-charges.svg': { x: 0.5061, y: 0.4969, w: 1.4015, h: 0.9435 },
  './emblems/nb-emblem.svg': { x: 0.5, y: 0.5, w: 1.6, h: 1 },
  './emblems/new-mexico-zia.svg': { x: 0.5, y: 0.5, w: 0.489, h: 0.489 },
  './emblems/northern-ireland.svg': { x: 0.5, y: 0.5, w: 0.75, h: 1 },
  './emblems/nova-scotia-shield.svg': { x: 0.5, y: 0.4938, w: 0.3083, h: 0.3833 },
  './emblems/nt-au-rose.svg': { x: 0.6454, y: 0.5204, w: 0.6183, h: 0.5782 },
  './emblems/nunavut-inuksuk.svg': { x: 0.4791, y: 0.5, w: 0.7525, h: 1 },
  './emblems/nwt-emblem.svg': { x: 0.5437, y: 0.4259, w: 0.8452, h: 0.8518 },
  './emblems/ontario-shield.svg': { x: 0.75, y: 0.5, w: 0.412, h: 0.512 },
  './emblems/pei-emblem.svg': { x: 0.5, y: 0.5, w: 1.4591, h: 1 },
  './emblems/rhode-island-anchor.svg': { x: 0.5, y: 0.492, w: 0.4271, h: 0.493 },
  './emblems/sardinia-moors.svg': { x: 0.4966, y: 0.4995, w: 1.11, h: 0.8726 },
  './emblems/saskatchewan-shield.svg': { x: 0.4885, y: 0.4637, w: 1.5499, h: 0.8209 },
  './emblems/sicily-trinacria.svg': { x: 0.4958, y: 0.5004, w: 0.6229, h: 0.648 },
  './emblems/south-carolina-palmetto.svg': { x: 0.5125, y: 0.5258, w: 0.5225, h: 0.7303 },
  './emblems/tuscany-pegasus.svg': { x: 0.5, y: 0.5, w: 0.404, h: 0.3748 },
  './emblems/us-ct-arms.svg': { x: 0.5003, y: 0.5006, w: 0.9957, h: 0.7914 },
  './emblems/us-de-arms.svg': { x: 0.5, y: 0.5923, w: 0.7143, h: 0.7385 },
  './emblems/us-ia-emblem.svg': { x: 0.5001, y: 0.4777, w: 0.6853, h: 0.7283 },
  './emblems/us-id-emblem.svg': { x: 0.5, y: 0.5536, w: 0.5713, h: 0.5795 },
  './emblems/us-il-emblem.svg': { x: 0.5004, y: 0.5003, w: 0.6845, h: 0.8185 },
  './emblems/us-ks-emblem.svg': { x: 0.5, y: 0.5002, w: 0.8291, h: 0.9098 },
  './emblems/us-ky-emblem.svg': { x: 0.4998, y: 0.5008, w: 0.6711, h: 0.6677 },
  './emblems/us-la-pelican.svg': { x: 0.5, y: 0.514, w: 0.8631, h: 0.7529 },
  './emblems/us-ma-arms.svg': { x: 0.5012, y: 0.4802, w: 0.4549, h: 0.6152 },
  './emblems/us-me-arms.svg': { x: 0.5, y: 0.5, w: 0.4226, h: 0.5237 },
  './emblems/us-mi-arms.svg': { x: 0.5, y: 0.5, w: 0.7143, h: 0.8219 },
  './emblems/us-mo-arms.svg': { x: 0.5, y: 0.5, w: 0.5851, h: 0.5853 },
  './emblems/us-mt-seal.svg': { x: 0.5027, y: 0.4971, w: 1.1474, h: 0.7481 },
  './emblems/us-nc-scrolls.svg': { x: 0.1698, y: 0.504, w: 0.4839, h: 0.6836 },
  './emblems/us-nd-eagle.svg': { x: 0.5, y: 0.5, w: 0.9125, h: 0.8573 },
  './emblems/us-ne-seal.svg': { x: 0.5, y: 0.5, w: 0.72, h: 0.72 },
  './emblems/us-nh-emblem.svg': { x: 0.5, y: 0.5, w: 0.7538, h: 0.7625 },
  './emblems/us-nj-arms.svg': { x: 0.5075, y: 0.4831, w: 0.5477, h: 0.6139 },
  './emblems/us-nv-emblem.svg': { x: 0.2123, y: 0.3185, w: 0.4506, h: 0.4506 },
  './emblems/us-ny-arms.svg': { x: 0.5, y: 0.5002, w: 0.8566, h: 0.8481 },
  './emblems/us-ok-emblem.svg': { x: 0.5, y: 0.5, w: 0.7303, h: 0.7658 },
  './emblems/us-pa-arms.svg': { x: 0.5, y: 0.5, w: 1.024, h: 0.6094 },
  './emblems/us-sd-emblem.svg': { x: 0.5, y: 0.4998, w: 0.7568, h: 0.7571 },
  './emblems/us-va-seal.svg': { x: 0.4996, y: 0.5005, w: 0.7314, h: 0.7314 },
  './emblems/us-vt-arms.svg': { x: 0.5, y: 0.5033, w: 0.5757, h: 0.6927 },
  './emblems/us-wa-seal.svg': { x: 0.5, y: 0.5, w: 0.5462, h: 0.5421 },
  './emblems/us-wi-arms.svg': { x: 0.5, y: 0.5, w: 0.808, h: 0.896 },
  './emblems/us-wv-arms.svg': { x: 0.5, y: 0.5069, w: 0.8166, h: 0.6945 },
  './emblems/us-wy-bison.svg': { x: 0.5, y: 0.5, w: 0.6217, h: 0.4577 },
  './emblems/utah-beehive.svg': { x: 0.5, y: 0.5, w: 1.6667, h: 1 },
  './emblems/valencia-coronada.svg': { x: 0.1541, y: 0.5, w: 0.363, h: 1 },
  './emblems/veneto-lion.svg': { x: 0.5, y: 0.5, w: 1.4987, h: 1 },
  './emblems/victoria-stars.svg': { x: 0.75, y: 0.2333, w: 0.204, h: 0.204 },
  './emblems/wales-dragon.svg': { x: 0.5003, y: 0.4992, w: 1.359, h: 0.8595 },
  './emblems/yukon-emblem.svg': { x: 0.5, y: 0.5, w: 0.5889, h: 0.8426 },
};

// Complete Subdivisions of 7 Countries (131 total):
// United States: 51 (50 states + DC)
// Canada: 13 (10 provinces + 3 territories)
// United Kingdom: 4
// Spain: 19 (17 autonomous communities + Ceuta + Melilla)
// Germany: 16 (16 Bundesländer)
// Australia: 8 (6 states + 2 territories)
// Italy: 20 (20 regions)

const US_STATES: Array<[string, string, string, string, string?]> = [
  ['al', 'Alabama', 'saltire', '#FFFFFF|#B10021', undefined],
  ['ak', 'Alaska', 'solid', '#0F204B', 'akstars'],
  ['az', 'Arizona', 'hstrip', '#002868', 'azrays'],
  ['ar', 'Arkansas', 'solid', '#BF0A30', './emblems/arkansas-diamond.svg|File:Flag_of_Arkansas.svg'],
  ['ca', 'California', 'hstrip', '#FFFFFF|#B71234', './emblems/california-bear.svg|File:Bear_of_California.svg'],
  ['co', 'Colorado', 'hstrip', '#002868|#FFFFFF|#002868', 'coc'],
  ['ct', 'Connecticut', 'solid', '#0C2D83', './emblems/us-ct-arms.svg|File:Flag_of_Connecticut.svg'],
  ['de', 'Delaware', 'solid', '#669CA4', './emblems/us-de-arms.svg|File:Flag_of_Delaware.svg'],
  ['fl', 'Florida', 'saltire', '#FFFFFF|#D32011', 'File:Seal_of_Florida.svg'],
  ['ga', 'Georgia', 'hstrip', '#BF0A30|#FFFFFF|#BF0A30', './emblems/georgia-us-emblem.svg|File:Flag_of_Georgia_(U.S._state).svg'],
  ['hi', 'Hawaii', 'hstrip', '#FFFFFF|#C8102E|#012169|#FFFFFF|#C8102E|#012169|#FFFFFF|#C8102E', 'uj'],
  ['id', 'Idaho', 'solid', '#003776', './emblems/us-id-emblem.svg|File:Flag_of_Idaho.svg'],
  ['il', 'Illinois', 'solid', '#FFFFFF', './emblems/us-il-emblem.svg|File:Flag_of_Illinois.svg'],
  ['in', 'Indiana', 'solid', '#002868', './emblems/indiana-torch.svg|File:Flag_of_Indiana.svg'],
  ['ia', 'Iowa', 'vstrip', '#002868|#FFFFFF|#BF0A30', './emblems/us-ia-emblem.svg|File:Flag_of_Iowa.svg'],
  ['ks', 'Kansas', 'solid', '#00205B', './emblems/us-ks-emblem.svg|File:Flag_of_Kansas.svg'],
  ['ky', 'Kentucky', 'solid', '#000066', './emblems/us-ky-emblem.svg|File:Flag_of_Kentucky.svg'],
  ['la', 'Louisiana', 'solid', '#01447B', './emblems/us-la-pelican.svg|File:Flag_of_Louisiana.svg'],
  ['me', 'Maine', 'solid', '#002664', './emblems/us-me-arms.svg|File:Flag_of_Maine.svg'],
  ['md', 'Maryland', 'solid', '#000000', 'md'],
  ['ma', 'Massachusetts', 'solid', '#FFFFFF', './emblems/us-ma-arms.svg|File:Flag_of_Massachusetts.svg'],
  ['mi', 'Michigan', 'solid', '#00287E', './emblems/us-mi-arms.svg|File:Flag_of_Michigan.svg'],
  ['mn', 'Minnesota', 'solid', '#78C6E7', 'mn2024'],
  ['ms', 'Mississippi', 'vstrip', '#002868|#BF0A30|#002868', './emblems/mississippi-magnolia.svg|File:Flag_of_Mississippi.svg'],
  ['mo', 'Missouri', 'hstrip', '#BF0A30|#FFFFFF|#00205B', './emblems/us-mo-arms.svg|File:Flag_of_Missouri.svg'],
  ['mt', 'Montana', 'solid', '#002A86', './emblems/us-mt-seal.svg|File:Flag_of_Montana.svg'],
  ['ne', 'Nebraska', 'solid', '#002A86', './emblems/us-ne-seal.svg|File:Flag_of_Nebraska.svg'],
  ['nv', 'Nevada', 'solid', '#0033AB', './emblems/us-nv-emblem.svg|File:Flag_of_Nevada.svg'],
  ['nh', 'New Hampshire', 'solid', '#002A86', './emblems/us-nh-emblem.svg|File:Flag_of_New_Hampshire.svg'],
  ['nj', 'New Jersey', 'solid', '#E1B584', './emblems/us-nj-arms.svg|File:Flag_of_New_Jersey.svg'],
  ['nm', 'New Mexico', 'solid', '#FFD700', './emblems/new-mexico-zia.svg|File:Flag_of_New_Mexico.svg'],
  ['ny', 'New York', 'solid', '#002D72', './emblems/us-ny-arms.svg|File:Flag_of_New_York.svg'],
  ['nc', 'North Carolina', 'hstrip', '#BF0A30|#FFFFFF', './emblems/us-nc-scrolls.svg|File:Flag_of_North_Carolina.svg'],
  ['nd', 'North Dakota', 'solid', '#003A70', './emblems/us-nd-eagle.svg|File:Flag_of_North_Dakota.svg'],
  ['oh', 'Ohio', 'pennant', '#BF0A30|#FFFFFF|#BF0A30|#FFFFFF|#BF0A30', undefined],
  ['ok', 'Oklahoma', 'solid', '#0073CF', './emblems/us-ok-emblem.svg|File:Flag_of_Oklahoma.svg'],
  ['or', 'Oregon', 'solid', '#000080', 'File:Seal_of_Oregon.svg'],
  ['pa', 'Pennsylvania', 'solid', '#00205B', './emblems/us-pa-arms.svg|File:Flag_of_Pennsylvania.svg'],
  ['ri', 'Rhode Island', 'solid', '#FFFFFF', './emblems/rhode-island-anchor.svg|File:Flag_of_Rhode_Island.svg'],
  ['sc', 'South Carolina', 'solid', '#003366', './emblems/south-carolina-palmetto.svg|File:Flag_of_South_Carolina.svg'],
  ['sd', 'South Dakota', 'solid', '#0074A8', './emblems/us-sd-emblem.svg|File:Flag_of_South_Dakota.svg'],
  ['tn', 'Tennessee', 'solid', '#CC0000', 'tnstars'],
  ['tx', 'Texas', 'hstrip', '#FFFFFF|#BF0A30', 'txbar'],
  ['ut', 'Utah', 'hstrip', '#071D49|#FFFFFF|#AA0200', './emblems/utah-beehive.svg|File:Flag_of_Utah.svg'],
  ['vt', 'Vermont', 'solid', '#003366', './emblems/us-vt-arms.svg|File:Flag_of_Vermont.svg'],
  ['va', 'Virginia', 'solid', '#012168', './emblems/us-va-seal.svg|File:Flag_of_Virginia.svg'],
  ['wa', 'Washington', 'solid', '#00843D', './emblems/us-wa-seal.svg|File:Flag_of_Washington.svg'],
  ['wv', 'West Virginia', 'solid', '#FFFFFF', './emblems/us-wv-arms.svg|File:Flag_of_West_Virginia.svg'],
  ['wi', 'Wisconsin', 'solid', '#002986', './emblems/us-wi-arms.svg|File:Flag_of_Wisconsin.svg'],
  ['wy', 'Wyoming', 'solid', '#00205B', './emblems/us-wy-bison.svg|File:Flag_of_Wyoming.svg'],
  ['dc', 'Washington, D.C.', 'hstrip', '#FFFFFF|#E81B39|#FFFFFF|#E81B39|#FFFFFF', 'dcstars'],
];

const usPresets: FlagPreset[] = US_STATES.map(([code, name, kind, colorStr, emblem]) => {
  const id = `sd-us-${code}`;
  const colors = colorStr.split('|');
  const layers: FlagLayer[] =
    kind === 'saltire'
      ? [saltire(`${id}-d`, colors[0], colors[1], undefined, 0, 0.18)]
      : kind === 'hstrip'
        ? [hStripes(`${id}-d`, colors, code === 'ca' ? [5, 1] : code === 'dc' ? [3, 2, 2, 2, 6] : undefined)]
        : kind === 'vstrip'
          ? [vStripes(`${id}-d`, colors, code === 'ia' ? [1, 2, 1] : undefined)]
          : kind === 'pennant'
            ? [chevron(`${id}-d`, ['#002868', ...colors], 0.44)]
            : [solid(`${id}-d`, colors[0])];

  if (emblem === 'uj') {
    layers.push(unionJackCanton(`${id}-uj`, 1, 2));
  } else if (code === 'oh') {
    layers.push(
      svgLayer({ id: `${id}-ostars`, name: '17 Stars', rawSvg: buildStarCircleSvg(13, '#FFFFFF', 36, 6.2), viewBox: '0 0 100 100', x: 0.14, y: 0.5, width: 0.42, height: 0.42 }),
      svgLayer({ id: `${id}-o`, name: 'Ohio O Disc', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#FFFFFF"/><circle cx="50" cy="50" r="28" fill="#BF0A30"/></svg>', viewBox: '0 0 100 100', x: 0.14, y: 0.5, width: 0.24, height: 0.24 })
    );
  } else if (emblem === 'mn2024') {
    layers.push(
      chevron(`${id}-k`, ['#002D5D', 'transparent'], 0.46),
      star(`${id}-star`, '#FFFFFF', 0.2, 0.5, 0.34, 8, 22.5)
    );
  } else if (emblem === 'txbar') {
    layers.push(cantonDiv(`${id}-bar`, '#002868', 0.333, 1), star(`${id}-s`, '#FFFFFF', 0.167, 0.5, 0.34));
  } else if (emblem === 'ncbar') {
    layers.push(cantonDiv(`${id}-bar`, '#002868', 0.333, 1), star(`${id}-s`, '#FFFFFF', 0.167, 0.5, 0.24));
  } else if (emblem === 'dcstars') {
    layers.push(star(`${id}-s1`, '#E81B39', 0.25, 0.1, 0.14), star(`${id}-s2`, '#E81B39', 0.5, 0.1, 0.14), star(`${id}-s3`, '#E81B39', 0.75, 0.1, 0.14));
  } else if (emblem === 'tnstars') {
    layers.push(
      shape({ id: `${id}-fw`, name: 'White Fly Bar', shape: 'rect', fill: '#FFFFFF', x: 0.905, y: 0.5, width: 0.03, height: 1 }),
      shape({ id: `${id}-fb`, name: 'Blue Fly Bar', shape: 'rect', fill: '#002D65', x: 0.955, y: 0.5, width: 0.135, height: 1 }),
      disc(`${id}-dw`, '#FFFFFF', 0.45, 0.5, 0.56),
      disc(`${id}-db`, '#002D65', 0.45, 0.5, 0.5),
      star(`${id}-s1`, '#FFFFFF', 0.45, 0.365, 0.155, 5, 18),
      star(`${id}-s2`, '#FFFFFF', 0.375, 0.565, 0.155, 5, -36),
      star(`${id}-s3`, '#FFFFFF', 0.525, 0.565, 0.155, 5, 54)
    );
  } else if (emblem === 'coc') {
    layers.push(
      svgLayer({ id: `${id}-c`, name: 'Colorado C & Gold Disc', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M90,32 A44,44 0 1,0 90,68 L68,59 A22,22 0 1,1 68,41 Z" fill="#BF0A30"/><circle cx="50" cy="50" r="22" fill="#FFD700"/></svg>', viewBox: '0 0 100 100', x: 0.36, y: 0.5, width: 0.62, height: 0.62 })
    );
  } else if (emblem === 'akstars') {
    layers.push(
      star(`${id}-np`, '#FFCC00', 0.81, 0.21, 0.15),
      star(`${id}-d1`, '#FFCC00', 0.18, 0.32, 0.085),
      star(`${id}-d2`, '#FFCC00', 0.28, 0.40, 0.085),
      star(`${id}-d3`, '#FFCC00', 0.37, 0.51, 0.085),
      star(`${id}-d4`, '#FFCC00', 0.48, 0.60, 0.085),
      star(`${id}-d5`, '#FFCC00', 0.65, 0.65, 0.085),
      star(`${id}-d6`, '#FFCC00', 0.61, 0.83, 0.085),
      star(`${id}-d7`, '#FFCC00', 0.45, 0.78, 0.085)
    );
  } else if (emblem === 'azrays') {
    layers.push(
      { ...rays(`${id}-rays`, '#BF0A30', '#FED700', 26, 0.5, 0.5, 'Arizona Sun Rays'), clipRegion: 'top-half' as const },
      star(`${id}-cu`, '#CE5C17', 0.5, 0.5, 0.44)
    );
  } else if (emblem === 'md') {
    layers.push(
      quarterly(`${id}-q`, ['#000000', '#FFFFFF', '#FFFFFF', '#000000'], 'Maryland Quarterly'),
      svgLayer({ id: `${id}-md1`, name: 'Calvert Quarters', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12"><path fill="#eaaa00" d="M0,12 V2 L3,4 V12 h3 V0 h3 V12 h3 V0 h3 V12 h3 V10 L3,0 V4 L15,12 z"/></svg>', viewBox: '0 0 18 12', x: 0.25, y: 0.25, width: 0.75, height: 0.5, preserveAspectRatio: false }),
      svgLayer({ id: `${id}-md4`, name: 'Calvert Q4', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 12"><path fill="#eaaa00" d="M0,12 V2 L3,4 V12 h3 V0 h3 V12 h3 V0 h3 V12 h3 V10 L3,0 V4 L15,12 z"/></svg>', viewBox: '0 0 18 12', x: 0.75, y: 0.75, width: 0.75, height: 0.5, preserveAspectRatio: false }),
      svgLayer({ id: `${id}-md2`, name: 'Crossland Q2', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 18 12"><defs><path id="c" transform="scale(.024)" d="M0,215 a32 32 0 0 0 32 -32 v-16 h31 a32 32 0 0 0 0 -64 h-31 V32 H231 v31 a32 32 0 0 0 64 0 v-31 h28 a32 32 0 0 0 32 -32 L0,0 z"/></defs><path fill="#9d2235" d="M9,0 h9 v6 h-18 v6 h9 z"/><g transform="translate(9,6)"><use fill="#9d2235" xlink:href="#c"/><use fill="#fff" transform="scale(-1 1)" xlink:href="#c"/><use fill="#fff" transform="scale(1 -1)" xlink:href="#c"/><use fill="#9d2235" transform="scale(-1)" xlink:href="#c"/></g></svg>', viewBox: '0 0 18 12', x: 0.75, y: 0.25, width: 0.75, height: 0.5, preserveAspectRatio: false }),
      svgLayer({ id: `${id}-md3`, name: 'Crossland Q3', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 18 12"><defs><path id="c" transform="scale(.024)" d="M0,215 a32 32 0 0 0 32 -32 v-16 h31 a32 32 0 0 0 0 -64 h-31 V32 H231 v31 a32 32 0 0 0 64 0 v-31 h28 a32 32 0 0 0 32 -32 L0,0 z"/></defs><path fill="#9d2235" d="M9,0 h9 v6 h-18 v6 h9 z"/><g transform="translate(9,6)"><use fill="#9d2235" xlink:href="#c"/><use fill="#fff" transform="scale(-1 1)" xlink:href="#c"/><use fill="#fff" transform="scale(1 -1)" xlink:href="#c"/><use fill="#9d2235" transform="scale(-1)" xlink:href="#c"/></g></svg>', viewBox: '0 0 18 12', x: 0.25, y: 0.75, width: 0.75, height: 0.5, preserveAspectRatio: false })
    );
  }
  if (code === 'nc') {
    layers.push(cantonDiv(`${id}-bar`, '#00205B', 0.333, 1));
  } else if (code === 'de') {
    layers.push(diamond(`${id}-dia`, '#C7A97F', 0.5, 0.5, 1.07, 0.67, 'Colonial Buff Diamond'));
  } else if (code === 'wy') {
    layers.push(borderDiv(`${id}-bdw`, '#00205B', '#FFFFFF', 0.08), borderDiv(`${id}-bdr`, 'transparent', '#BF0A30', 0.05));
  } else if (code === 'wv') {
    layers.push(borderDiv(`${id}-bd`, '#FFFFFF', '#00205B', 0.075));
  } else if (code === 'or') {
    layers.push(
      pattern({ id: `${id}-st`, name: '33 Stars', patternKind: 'star-circle', chargeId: 'star-5', fill: '#FFCC00', strokeWidth: 0, count: 33, x: 0.5, y: 0.5, width: 0.56, height: 0.56, itemScale: 0.06, rotateOutward: false }),
      textLayer({ id: `${id}-t1`, name: 'Oregon Top Text', text: 'STATE OF OREGON', x: 0.5, y: 0.14, width: 1.05, height: 0.12, fontFamily: 'Georgia', fontSize: 38, fontWeight: 700, letterSpacing: 3, fill: '#FFCC00', strokeWidth: 0 }),
      textLayer({ id: `${id}-t2`, name: 'Oregon Year', text: '1859', x: 0.5, y: 0.87, width: 0.5, height: 0.1, fontFamily: 'Georgia', fontSize: 36, fontWeight: 700, letterSpacing: 4, fill: '#FFCC00', strokeWidth: 0 })
    );
  }

  if (code === 'ca') {
    layers.push(
      star(`${id}-star`, '#B71234', 0.167, 0.21, 0.2),
      textLayer({
        id: `${id}-txt`,
        name: 'California Republic Text',
        text: 'CALIFORNIA REPUBLIC',
        x: 0.5,
        y: 0.71,
        width: 1.15,
        height: 0.12,
        fontFamily: 'Georgia',
        fontSize: 44,
        fontWeight: 700,
        letterSpacing: 4,
        fill: '#584528',
        strokeWidth: 0,
      })
    );
  } else if (code === 'sc') {
    layers.push(crescent(`${id}-c`, '#FFFFFF', 0.145, 0.225, 0.22, -32, 'Palmetto Crescent'));
  } else if (code === 'ri') {
    layers.push(
      pattern({
        id: `${id}-stars`,
        name: '13 Colony Stars',
        patternKind: 'star-circle',
        chargeId: 'star-5',
        fill: '#FEC500',
        strokeWidth: 0,
        count: 13,
        x: 0.5,
        y: 0.5,
        width: 0.76,
        height: 0.76,
        itemScale: 0.115,
        rotateOutward: true,
      })
    );
  } else if (code === 'ga') {
    layers.push(
      cantonDiv(`${id}-can`, '#00205B', 0.4167, 0.6667, 'Blue Canton'),
      pattern({
        id: `${id}-stars`,
        name: '13 Original Stars',
        patternKind: 'star-circle',
        chargeId: 'star-5',
        fill: '#FFFFFF',
        strokeWidth: 0,
        count: 13,
        x: 0.208,
        y: 0.333,
        width: 0.58,
        height: 0.58,
        itemScale: 0.11,
        rotateOutward: false,
      })
    );
  }

  const isLocal = Boolean(emblem && emblem.startsWith('./emblems/'));
  const [localUrl, refFile] = isLocal ? emblem!.split('|') : [undefined, emblem];
  const hasFile = Boolean(refFile && refFile.startsWith('File:'));
  const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
  return makePreset({
    id,
    name: `${name} (US)`,
    category: 'Subdivision',
    region: 'United States',
    ratio: code === 'hi' ? [1, 2] : code === 'ut' ? [3, 5] : code === 'ga' ? [5, 8] : [2, 3],
    cut: code === 'oh' ? 'burgee' : 'rectangle',
    bg: colors[0],
    desc: `Editable ${name} state flag${hasFile ? ' with Wikimedia emblem' : ''}`,
    layers,
    emblems: hasFile
      ? [{
          file: refFile!,
          localUrl,
          name: `${name} Emblem`,
          x: lm ? lm.x : code === 'ga' ? 0.208 : 0.5,
          y: lm ? lm.y : code === 'ga' ? 0.312 : 0.5,
          w: lm ? lm.w : 0.54,
          h: lm ? lm.h : 0.56,
        }]
      : undefined,
  });
});

// Canada (13: 10 provinces + 3 territories)
const CANADA_SUBS: Array<[string, string, string, string?, number?, number?]> = [
  ['ab', 'Alberta', '#0D3692', './emblems/alberta-shield.svg|File:Flag_of_Alberta.svg', 0.5062, 0.5],
  ['bc', 'British Columbia', '#FFFFFF', undefined, 0.5, 0.5],
  ['mb', 'Manitoba', '#C8102E', './emblems/manitoba-shield.svg|File:Flag_of_Manitoba.svg', 0.7493, 0.5],
  ['nb', 'New Brunswick', '#FFD100', './emblems/nb-emblem.svg|File:Flag_of_New_Brunswick.svg', 0.5, 0.5],
  ['nl', 'Newfoundland and Labrador', '#FFFFFF', undefined, 0.5, 0.5],
  ['ns', 'Nova Scotia', '#FFFFFF', './emblems/nova-scotia-shield.svg|File:Flag_of_Nova_Scotia.svg', 0.5, 0.4938],
  ['on', 'Ontario', '#C8102E', './emblems/ontario-shield.svg|File:Flag_of_Ontario.svg', 0.75, 0.5],
  ['pe', 'Prince Edward Island', '#FFFFFF', './emblems/pei-emblem.svg|File:Flag_of_Prince_Edward_Island.svg', 0.5, 0.5],
  ['qc', 'Quebec', '#003399', undefined, 0.5, 0.5],
  ['sk', 'Saskatchewan', '#076A21', './emblems/saskatchewan-shield.svg|File:Flag_of_Saskatchewan.svg', 0.4885, 0.4637],
  ['nt', 'Northwest Territories', '#003893', './emblems/nwt-emblem.svg|File:Flag_of_the_Northwest_Territories.svg', 0.5437, 0.4259],
  ['nu', 'Nunavut', '#FFCD00', './emblems/nunavut-inuksuk.svg|File:Flag_of_Nunavut.svg', 0.4791, 0.5],
  ['yt', 'Yukon', '#009E49', './emblems/yukon-emblem.svg|File:Flag_of_Yukon.svg', 0.5, 0.5],
];

const canadaPresets: FlagPreset[] = CANADA_SUBS.map(([code, name, bg, file, ex = 0.5, ey = 0.5]) => {
  const id = `sd-ca-${code}`;
  const isEnsign = code === 'mb' || code === 'on';
  const isPale = code === 'nt' || code === 'yt';
  const layers: FlagLayer[] = isEnsign
    ? [solid(`${id}-bg`, bg), unionJackCanton(`${id}-uj`, 1, 2)]
    : isPale
      ? [vStripes(`${id}-d`, [bg, '#FFFFFF', code === 'yt' ? '#0738AC' : bg], [1, 2, 1])]
      : code === 'sk'
        ? [hStripes(`${id}-d`, ['#076A21', '#FDD401'])]
        : code === 'nu'
          ? [vStripes(`${id}-d`, ['#FFCD00', '#FFFFFF']), star(`${id}-st`, '#0164BB', 0.885, 0.16, 0.15, 5, 18)]
          : code === 'nb'
            ? [hStripes(`${id}-d`, ['#C8102E', '#FFCD00'], [1, 2])]
            : code === 'pe'
              ? [hStripes(`${id}-d`, ['#D54040', '#FFFFFF'], [1, 2])]
              : code === 'bc'
                ? [
                    solid(`${id}-bg`, '#FFFFFF'),
                    { ...wavy(`${id}-waves`, ['#0047BB', '#FFFFFF', '#0047BB', '#FFFFFF', '#0047BB', '#FFFFFF', '#0047BB', '#FFFFFF'], 7, 'Pacific Waves'), clipRegion: 'bottom-half' as const },
                    svgLayer({ id: `${id}-uj`, name: 'Union Jack Band', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 20"><rect width="60" height="20" fill="#012169"/><path d="M0,0 L60,20 M60,0 L0,20" stroke="#fff" stroke-width="5"/><path d="M0,0 L60,20 M60,0 L0,20" stroke="#C8102E" stroke-width="2"/><path d="M30,0 v20 M0,10 h60" stroke="#fff" stroke-width="8"/><path d="M30,0 v20 M0,10 h60" stroke="#C8102E" stroke-width="4.5"/></svg>', viewBox: '0 0 60 20', x: 0.5, y: 0.21, width: 1.6667, height: 0.42, preserveAspectRatio: false }),
                  ]
              : code === 'nl'
                ? [
                    solid(`${id}-bg`, '#FFFFFF'),
                    svgLayer({
                      id: `${id}-geo`,
                      name: 'Newfoundland Geometric Field',
                      rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 216"><path fill="#003865" d="m31.59 9h135.47v78.22zm0 198h135.47v-78.22zm-15.59-9.48v-81.52h141.21zm0-179.04v81.52h141.21z"/><path fill="#BA0C2F" d="m187.06 87.22V9h230.94zm0 11.54h178.94l30 9.24-30 9.24H187.06l16-9.24zm0 30.02v78.22h230.94zm176.31 69.22H196.06v-56.67zm0-180H196.06v56.67z"/><path fill="#FFA400" d="m201.99 102.76h163.41l17.01 5.24-17.01 5.24H201.99l9.07-5.24z"/></svg>',
                      viewBox: '0 0 432 216',
                      x: 0.5,
                      y: 0.5,
                      width: 2.0,
                      height: 1.0,
                      preserveAspectRatio: false,
                    }),
                  ]
                : code === 'ns'
                  ? [saltire(`${id}-d`, '#FFFFFF', '#003893', undefined, 0, 0.2)]
                  : code === 'qc'
                    ? [
                        sCross(`${id}-x`, '#003399', '#FFFFFF', undefined, 0, 0.2),
                        charge({ id: `${id}-f1`, name: 'Fleur-de-lis TL', chargeId: 'fleur-de-lis', fill: '#FFFFFF', x: 0.21, y: 0.21, width: 0.26, height: 0.26 }),
                        charge({ id: `${id}-f2`, name: 'Fleur-de-lis TR', chargeId: 'fleur-de-lis', fill: '#FFFFFF', x: 0.79, y: 0.21, width: 0.26, height: 0.26 }),
                        charge({ id: `${id}-f3`, name: 'Fleur-de-lis BL', chargeId: 'fleur-de-lis', fill: '#FFFFFF', x: 0.21, y: 0.79, width: 0.26, height: 0.26 }),
                        charge({ id: `${id}-f4`, name: 'Fleur-de-lis BR', chargeId: 'fleur-de-lis', fill: '#FFFFFF', x: 0.79, y: 0.79, width: 0.26, height: 0.26 }),
                      ]
                    : [solid(`${id}-bg`, bg)];
  const isLocal = Boolean(file && file.startsWith('./emblems/'));
  const [localUrl, refFile] = isLocal ? file!.split('|') : [undefined, file];
  const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
  return makePreset({
    id,
    name: `${name} (CA)`,
    category: 'Subdivision',
    region: 'Canada',
    ratio: code === 'bc' ? [3, 5] : code === 'nb' ? [5, 8] : code === 'pe' ? [2, 3] : [1, 2],
    bg,
    desc: `Canadian ${name} provincial/territorial flag`,
    layers,
    emblems:
      code === 'bc'
        ? [
            { file: 'File:Flag_of_British_Columbia.svg', localUrl: './emblems/bc-sun.svg', name: 'BC Setting Sun', x: 0.5, y: 0.7117, w: 1.6667, h: 0.5766 },
            { file: 'File:Flag_of_British_Columbia.svg', localUrl: './emblems/bc-crown.svg', name: 'BC Royal Crown', x: 0.5001, y: 0.2113, w: 0.2504, h: 0.1347 },
          ]
        : refFile
          ? [{
              file: refFile,
              localUrl,
              name: `${name} Emblem`,
              x: lm ? lm.x : ex,
              y: lm ? lm.y : ey,
              w: lm ? lm.w : 0.44,
              h: lm ? lm.h : 0.56,
            }]
          : undefined,
  });
});

// United Kingdom (4 nations)
const ukSubPresets: FlagPreset[] = [
  makePreset({
    id: 'sd-uk-en', name: 'England', category: 'Subdivision', region: 'United Kingdom', ratio: [3, 5], bg: '#FFFFFF',
    desc: 'St George red cross on white field',
    layers: [sCross('sd-uk-en-d', '#FFFFFF', '#CE1124', undefined, 0, 0.2)],
  }),
  makePreset({
    id: 'sd-uk-sc', name: 'Scotland', category: 'Subdivision', region: 'United Kingdom', ratio: [3, 5], bg: '#005EB8',
    desc: 'St Andrew white saltire on azure field',
    layers: [saltire('sd-uk-sc-d', '#005EB8', '#FFFFFF', undefined, 0, 0.2)],
  }),
  makePreset({
    id: 'sd-uk-wa', name: 'Wales', category: 'Subdivision', region: 'United Kingdom', ratio: [3, 5], bg: '#FFFFFF',
    desc: 'White over green bicolour with the Red Dragon of Wales',
    layers: [hStripes('sd-uk-wa-d', ['#FFFFFF', '#00B140'])],
    emblems: [{ file: 'File:Flag_of_Wales.svg', localUrl: './emblems/wales-dragon.svg', name: 'Y Ddraig Goch (Red Dragon)', x: 0.5003, y: 0.4992, w: 1.359, h: 0.8595 }],
  }),
  makePreset({
    id: 'sd-uk-ni', name: 'Northern Ireland (Ulster)', category: 'Subdivision', region: 'United Kingdom', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Ulster Banner red cross with crowned star and Red Hand',
    layers: [sCross('sd-uk-ni-d', '#FFFFFF', '#CE1124', undefined, 0, 0.2)],
    emblems: [{ file: 'Flag_of_Northern_Ireland_(Coat of arms, White)', localUrl: './emblems/northern-ireland.svg', name: 'Coat of Arms of Northern Ireland', x: 0.5, y: 0.5, w: 1.5, h: 1, fallback: 'shield', fallbackColor: '#CE1124' }],
  }),
];

// Spain (19: 17 autonomous communities + Ceuta & Melilla)
const SPAIN_SUBS: Array<[string, string, string, string, string?]> = [
  ['an', 'Andalusia', 'hstrip', '#006233|#FFFFFF|#006233', 'File:Escudo_de_Andalucía.svg'],
  ['ar', 'Aragon', 'hstrip', '#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09', 'File:Escudo_de_Aragón.svg'],
  ['as', 'Asturias', 'solid', '#0066FF', './emblems/asturias-cross.svg|File:Flag_of_Asturias.svg'],
  ['ib', 'Balearic Islands', 'hstrip', '#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09', 'File:Escudo_de_las_Islas_Baleares.svg'],
  ['pv', 'Basque Country', 'saltire', '#D52B1E|#009B48', undefined],
  ['cn', 'Canary Islands', 'vstrip', '#FFFFFF|#0066CC|#FFCC00', 'File:Escudo_de_Canarias.svg'],
  ['cb', 'Cantabria', 'hstrip', '#FFFFFF|#D52B1E', 'File:Escudo_de_Cantabria.svg'],
  ['cm', 'Castilla-La Mancha', 'vstrip', '#910048|#FFFFFF', 'File:Escudo_de_Castilla-La_Mancha.svg'],
  ['cl', 'Castile and León', 'solid', '#8A1538', './emblems/castile-leon-charges.svg|File:Flag_of_Castile_and_León.svg'],
  ['ct', 'Catalonia', 'hstrip', '#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09', undefined],
  ['ex', 'Extremadura', 'hstrip', '#008000|#FFFFFF|#000000', 'File:Escudo_de_Extremadura.svg'],
  ['ga', 'Galicia', 'bend', '#FFFFFF|#0099CC|#FFFFFF', 'File:Escudo_de_Galicia.svg'],
  ['ri', 'La Rioja', 'hstrip', '#D52B1E|#FFFFFF|#008000|#FFCC00', './emblems/la-rioja-escudo.svg|File:Flag_of_La_Rioja_(with_coat_of_arms).svg'],
  ['md', 'Madrid (Community)', 'solid', '#C8102E', undefined],
  ['mc', 'Murcia', 'solid', '#8A1538', './emblems/murcia-charges.svg|File:Flag_of_the_Region_of_Murcia.svg'],
  ['nc', 'Navarre', 'solid', '#D52B1E', 'File:Escudo_de_Navarra.svg'],
  ['vc', 'Valencian Community', 'hstrip', '#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09|#DA121A|#FCDD09', './emblems/valencia-coronada.svg|File:Flag_of_the_Land_of_Valencia_(official).svg'],
  ['ce', 'Ceuta', 'solid', '#000000', 'File:Escudo_de_Ceuta.svg'],
  ['ml', 'Melilla', 'solid', '#0066CC', 'File:Escudo_de_Melilla.svg'],
];

const spainPresets: FlagPreset[] = SPAIN_SUBS.map(([code, name, kind, colorStr, file]) => {
  const id = `sd-es-${code}`;
  const colors = colorStr.split('|');
  const isLocal = Boolean(file && file.startsWith('./emblems/'));
  const [localUrl, refFile] = isLocal ? file!.split('|') : [undefined, file];
  const fullFlag = Boolean(refFile?.includes('Flag_of_') && !isLocal);
  const layers: FlagLayer[] =
    code === 'cl'
      ? [quarterly(`${id}-d`, ['#8A1538', '#FFFFFF', '#FFFFFF', '#8A1538'], 'Castile & León Quarterly')]
      : code === 'vc'
        ? [hStripes(`${id}-d`, colors), cantonDiv(`${id}-bar`, '#0038A8', 0.25, 1)]
        : kind === 'hstrip'
          ? [hStripes(`${id}-d`, colors)]
          : kind === 'vstrip'
            ? [vStripes(`${id}-d`, colors)]
            : kind === 'bend'
              ? [bend(`${id}-d`, colors, [4, 1, 4])]
              : kind === 'saltire'
                ? [saltire(`${id}-d`, colors[0], colors[1]), sCross(`${id}-x`, 'transparent', '#FFFFFF')]
                : [solid(`${id}-d`, colors[0])];
  if (code === 'md') {
    layers.push(
      star(`${id}-s1`, '#FFFFFF', 0.2, 0.35, 0.14),
      star(`${id}-s2`, '#FFFFFF', 0.4, 0.35, 0.14),
      star(`${id}-s3`, '#FFFFFF', 0.6, 0.35, 0.14),
      star(`${id}-s4`, '#FFFFFF', 0.8, 0.35, 0.14),
      star(`${id}-s5`, '#FFFFFF', 0.3, 0.65, 0.14),
      star(`${id}-s6`, '#FFFFFF', 0.5, 0.65, 0.14),
      star(`${id}-s7`, '#FFFFFF', 0.7, 0.65, 0.14)
    );
  }
  const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
  return makePreset({
    id,
    name: `${name} (ES)`,
    category: 'Subdivision',
    region: 'Spain',
    ratio: code === 'vc' ? [1, 2] : [2, 3],
    bg: colors[0],
    desc: `Spanish autonomous community of ${name}`,
    layers,
    emblems: refFile
      ? [{
          file: refFile,
          localUrl,
          name: `${name} Emblem`,
          x: lm ? lm.x : code === 'cm' ? 0.25 : 0.5,
          y: lm ? lm.y : 0.5,
          w: lm ? lm.w : fullFlag ? 1.5 : 0.44,
          h: lm ? lm.h : fullFlag ? 1.0 : 0.54,
        }]
      : undefined,
  });
});

// Germany (16 Bundesländer)
const GERMANY_SUBS: Array<[string, string, string, string, string?]> = [
  // Fix Baden-Württemberg, Bavaria, Hesse, NRW, Saxony, Schleswig-Holstein, Thuringia, Mecklenburg-Vorpommern
  // Germany civil flags do NOT carry coats of arms; keep CoA only on state/civic flags that actually display it.
  ['bw', 'Baden-Württemberg', 'hstrip', '#000000|#FFCE00'],
  ['by', 'Bavaria', 'hstrip', '#FFFFFF|#008AD2'],
  ['be', 'Berlin', 'hstrip', '#DA121A|#FFFFFF|#DA121A', './emblems/berlin-bear.svg|File:Flag_of_Berlin.svg'],
  ['bb', 'Brandenburg', 'hstrip', '#DA121A|#FFFFFF', 'File:DEU_Brandenburg_COA.svg'],
  ['hb', 'Bremen', 'hstrip', '#DA121A|#FFFFFF|#DA121A|#FFFFFF|#DA121A|#FFFFFF|#DA121A|#FFFFFF', 'File:Bremen_Wappen.svg'],
  ['hh', 'Hamburg', 'solid', '#DA121A', './emblems/hamburg-castle.svg|File:Flag_of_Hamburg.svg'],
  ['he', 'Hesse', 'hstrip', '#DA121A|#FFFFFF'],
  ['ni', 'Lower Saxony', 'hstrip', '#000000|#DD0000|#FFCE00', 'File:Coat_of_arms_of_Lower_Saxony.svg'],
  ['mv', 'Mecklenburg-Vorpommern', 'hstrip', '#005AA0|#FFFFFF|#FFCE00|#FFFFFF|#DA121A'],
  ['nw', 'North Rhine-Westphalia', 'hstrip', '#009E49|#FFFFFF|#DA121A'],
  ['rp', 'Rhineland-Palatinate', 'hstrip', '#000000|#DD0000|#FFCE00', 'File:Coat_of_arms_of_Rhineland-Palatinate.svg'],
  ['sl', 'Saarland', 'hstrip', '#000000|#DD0000|#FFCE00', 'File:Wappen_des_Saarlands.svg'],
  ['sn', 'Saxony', 'hstrip', '#FFFFFF|#008000'],
  ['st', 'Saxony-Anhalt', 'hstrip', '#FFCE00|#000000', 'File:Wappen_Sachsen-Anhalt.svg'],
  ['sh', 'Schleswig-Holstein', 'hstrip', '#005AA0|#FFFFFF|#DA121A'],
  ['th', 'Thuringia', 'hstrip', '#FFFFFF|#DA121A'],
];

const germanyPresets: FlagPreset[] = GERMANY_SUBS.map(([code, name, kind, colorStr, file]) => {
  const id = `sd-de-${code}`;
  const colors = colorStr.split('|');
  const layers =
    kind === 'hstrip'
      ? [hStripes(`${id}-d`, colors, code === 'be' ? [1, 3, 1] : undefined)]
      : [solid(`${id}-d`, colors[0])];
  return makePreset({
    id,
    name: `${name} (DE)`,
    category: 'Subdivision',
    region: 'Germany',
    ratio: [3, 5],
    bg: colors[0],
    desc: `German Bundesland of ${name}${file ? ' with official emblem' : ' (civil flag)'}`,
    layers,
    emblems: file
      ? (() => {
          const isLocal = file.startsWith('./emblems/');
          const [localUrl, refFile] = isLocal ? file.split('|') : [undefined, file];
          const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
          return [
            {
              file: refFile,
              localUrl,
              name: `${name} Emblem`,
              x: lm ? lm.x : code === 'rp' ? 0.17 : 0.5,
              y: lm ? lm.y : code === 'rp' ? 0.28 : 0.5,
              w: lm ? lm.w : code === 'rp' ? 0.34 : 0.44,
              h: lm ? lm.h : code === 'rp' ? 0.42 : 0.54,
            },
          ];
        })()
      : undefined,
  });
});

// Australia (8: 6 states + ACT + NT)
const AUSTRALIA_SUBS: Array<[string, string, string, string?]> = [
  ['nsw', 'New South Wales', '#00247D', 'File:Badge_of_New_South_Wales.svg'],
  ['vic', 'Victoria', '#00247D', './emblems/victoria-stars.svg|File:Flag_of_Victoria_(Australia).svg'],
  ['qld', 'Queensland', '#00247D', 'File:Badge_of_Queensland.svg'],
  ['sa', 'South Australia', '#00247D', 'File:Badge_of_South_Australia.svg'],
  ['wa', 'Western Australia', '#00247D', 'File:Badge_of_Western_Australia.svg'],
  ['tas', 'Tasmania', '#00247D', 'File:Badge_of_Tasmania.svg'],
  ['act', 'Australian Capital Territory', '#00247D', './emblems/act-arms.svg|File:Flag_of_the_Australian_Capital_Territory.svg'],
  ['nt', 'Northern Territory', '#C85A17', "./emblems/nt-au-rose.svg|File:Flag_of_the_Northern_Territory.svg"],
];

const australiaPresets: FlagPreset[] = AUSTRALIA_SUBS.map(([code, name, bg, file]) => {
  const id = `sd-au-${code}`;
  const isTerritory = code === 'act' || code === 'nt';
  const layers = isTerritory
    ? [vStripes(`${id}-d`, [code === 'act' ? '#00247D' : '#000000', code === 'act' ? '#FFD100' : '#C85A17'], [1, 2]), svgLayer({ id: `${id}-sc`, name: 'Southern Cross', rawSvg: buildSouthernCrossSvg('#FFFFFF', 5), viewBox: '0 0 100 100', x: 0.167, y: 0.5, width: 0.48, height: 0.62 })]
    : code === 'vic'
      ? [solid(`${id}-bg`, bg), unionJackCanton(`${id}-uj`, 1, 2), svgLayer({ id: `${id}-sc`, name: 'Southern Cross', rawSvg: buildSouthernCrossSvg('#FFFFFF', 5), viewBox: '0 0 100 100', x: 0.75, y: 0.62, width: 0.44, height: 0.54 })]
      : [solid(`${id}-bg`, bg), unionJackCanton(`${id}-uj`, 1, 2)];
  const isLocal = Boolean(file && file.startsWith('./emblems/'));
  const [localUrl, refFile] = isLocal ? file!.split('|') : [undefined, file];
  const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
  return makePreset({
    id,
    name: `${name} (AU)`,
    category: 'Subdivision',
    region: 'Australia',
    ratio: [1, 2],
    bg,
    desc: `Australian ${isTerritory ? 'territory' : 'state'} flag of ${name}`,
    layers,
    emblems: refFile
      ? [{
          file: refFile,
          localUrl,
          name: `${name} Badge`,
          x: lm ? lm.x : 0.75,
          y: lm ? lm.y : 0.5,
          w: lm ? lm.w : 0.44,
          h: lm ? lm.h : 0.56,
        }]
      : undefined,
  });
});

// Italy (20 regions)
const ITALY_SUBS: Array<[string, string, string, string]> = [
  ['ab', 'Abruzzo', '#7D1935', 'File:Regione-Abruzzo-Stemma.svg'],
  ['bc', 'Basilicata', '#005EB8', 'File:Regione-Basilicata-Stemma.svg'],
  ['cl', 'Calabria', '#004A99', 'File:Coat_of_arms_of_Calabria.svg'],
  ['cm', 'Campania', '#005EB8', 'File:Regione-Campania-Stemma.svg'],
  ['er', 'Emilia-Romagna', '#FFFFFF', 'File:Regione-Emilia-Romagna-Stemma.svg'],
  ['fv', 'Friuli-Venezia Giulia', '#005EB8', './emblems/fvg-eagle.svg|File:Flag_of_Friuli-Venezia_Giulia.svg'],
  ['lz', 'Lazio', '#4A90E2', './emblems/lazio-emblem.svg|File:Flag_of_Lazio.svg'],
  ['lg', 'Liguria', '#009246', 'File:Coat_of_arms_of_Liguria.svg'],
  ['lm', 'Lombardy', '#009246', './emblems/lombardy-rosa.svg|File:Flag_of_Lombardy.svg'],
  ['mc', 'Marche', '#FFFFFF', 'File:Coat_of_arms_of_Marche.svg'],
  ['ml', 'Molise', '#005EB8', 'File:Regione-Molise-Stemma.svg'],
  ['pm', 'Piedmont', '#005EB8', 'File:Regione-Piemonte-Stemma.svg'],
  ['pu', 'Apulia (Puglia)', '#FFFFFF', './emblems/apulia-emblem.svg|File:Flag_of_Apulia.svg'],
  ['sd', 'Sardinia', '#FFFFFF', './emblems/sardinia-moors.svg|File:Flag_of_Sardinia,_Italy.svg'],
  ['sc', 'Sicily', '#DA121A', './emblems/sicily-trinacria.svg|File:Flag_of_Sicily.svg'],
  ['tc', 'Tuscany', '#FFFFFF', './emblems/tuscany-pegasus.svg|File:Flag_of_Tuscany.svg'],
  ['ta', 'Trentino-Alto Adige', '#FFFFFF', 'File:Coat_of_arms_of_Trentino-South_Tyrol.svg'],
  ['um', 'Umbria', '#009246', 'File:Regione-Umbria-Stemma.svg'],
  ['vd', 'Aosta Valley', '#000000', ''],
  ['vn', 'Veneto', '#9E1B32', './emblems/veneto-lion.svg|File:Flag_of_Veneto.svg'],
];

const italyPresets: FlagPreset[] = ITALY_SUBS.map(([code, name, bg, file]) => {
  const id = `sd-it-${code}`;
  const layers =
    code === 'lg'
      ? [vStripes(`${id}-d`, ['#009246', '#FFFFFF', '#CE2B37'])]
      : code === 'sc'
        ? [bend(`${id}-d`, ['#DA121A', '#FCD116'])]
        : code === 'tc'
          ? [hStripes(`${id}-d`, ['#E30613', '#FFFFFF', '#E30613'], [1, 4, 1])]
          : code === 'sd'
            ? [sCross(`${id}-d`, '#FFFFFF', '#DA121A', undefined, 0, 0.2)]
            : code === 'vd'
              ? [vStripes(`${id}-d`, ['#000000', '#DA121A'])]
              : code === 'ta'
                ? [hStripes(`${id}-d`, ['#FFFFFF', '#005EB8'])]
                : [solid(`${id}-d`, bg)];
  const isLocal = Boolean(file && file.startsWith('./emblems/'));
  const [localUrl, refFile] = isLocal ? file!.split('|') : [undefined, file];
  const lm = localUrl ? LOCAL_EMBLEM_METRICS[localUrl] : undefined;
  const fullFlag = Boolean(refFile?.includes('Flag_of_') && !isLocal);
  return makePreset({
    id,
    name: `${name} (IT)`,
    category: 'Subdivision',
    region: 'Italy',
    ratio: [2, 3],
    bg,
    desc: `Italian region of ${name}`,
    layers,
    emblems: refFile
      ? [{
          file: refFile,
          localUrl,
          name: `${name} Emblem`,
          x: lm ? lm.x : 0.5,
          y: lm ? lm.y : 0.5,
          w: lm ? lm.w : fullFlag ? 1.5 : 0.48,
          h: lm ? lm.h : fullFlag ? 1.0 : 0.56,
        }]
      : undefined,
  });
});

export const SUBDIVISION_PRESETS: FlagPreset[] = [
  ...usPresets,
  ...canadaPresets,
  ...ukSubPresets,
  ...spainPresets,
  ...germanyPresets,
  ...australiaPresets,
  ...italyPresets,
];
