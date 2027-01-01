import type { FlagPreset } from '../../types/flag';
import {
  bend,
  borderDiv,
  buildStarCircleSvg,
  cantonDiv,
  charge,
  chevron,
  crescent,
  disc,
  hStripes,
  makePreset,
  nordic,
  quarterly,
  sCross,
  saltire,
  sinister,
  solid,
  star,
  svgLayer,
  unionJackCanton,
  vStripes,
} from './builder';

// Dependent Territories & Special Regions (58)
export const TERRITORY_PRESETS: FlagPreset[] = [
  // --- British Overseas Territories & Crown Dependencies (17) ---
  makePreset({
    id: 'tr-gi', name: 'Gibraltar', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#FFFFFF',
    desc: 'White-red bicolour with three-towered castle and golden key',
    layers: [hStripes('tr-gi-div', ['#FFFFFF', '#DA000C'], [2, 1])],
    emblems: [{ file: 'File:Flag_of_Gibraltar.svg', localUrl: './emblems/gibraltar-castle.svg', name: 'Castle & Key of Gibraltar', x: 0.5, y: 0.5398, w: 0.5992, h: 0.9087 }],
  }),
  makePreset({
    id: 'tr-bm', name: 'Bermuda', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#CF142B',
    desc: 'Red Ensign with Coat of Arms of Bermuda',
    layers: [solid('tr-bm-bg', '#CF142B'), unionJackCanton('tr-bm-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Bermuda.svg', name: 'Coat of arms of Bermuda', x: 0.75, y: 0.5, w: 0.42, h: 0.48, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-ky', name: 'Cayman Islands', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of the Cayman Islands',
    layers: [solid('tr-ky-bg', '#012169'), unionJackCanton('tr-ky-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_Cayman_Islands.svg', name: 'Coat of arms of Cayman Islands', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-fk', name: 'Falkland Islands', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of the Falkland Islands',
    layers: [solid('tr-fk-bg', '#012169'), unionJackCanton('tr-fk-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_Falkland_Islands.svg', name: 'Coat of arms of Falkland Islands', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-vg', name: 'British Virgin Islands', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of the British Virgin Islands',
    layers: [solid('tr-vg-bg', '#012169'), unionJackCanton('tr-vg-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_British_Virgin_Islands.svg', name: 'Coat of arms of BVI', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-tc', name: 'Turks and Caicos', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of Turks and Caicos',
    layers: [solid('tr-tc-bg', '#012169'), unionJackCanton('tr-tc-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_Turks_and_Caicos_Islands.svg', name: 'Coat of arms of Turks & Caicos', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-ms', name: 'Montserrat', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of Montserrat',
    layers: [solid('tr-ms-bg', '#012169'), unionJackCanton('tr-ms-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Montserrat.svg', name: 'Coat of arms of Montserrat', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-ai', name: 'Anguilla', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with the three-dolphin shield of Anguilla',
    layers: [solid('tr-ai-bg', '#012169'), unionJackCanton('tr-ai-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Anguilla.svg', name: 'Coat of arms of Anguilla', x: 0.75, y: 0.5, w: 0.4, h: 0.48, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-pn', name: 'Pitcairn Islands', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of the Pitcairn Islands',
    layers: [solid('tr-pn-bg', '#012169'), unionJackCanton('tr-pn-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_Pitcairn_Islands.svg', name: 'Coat of arms of Pitcairn', x: 0.75, y: 0.5, w: 0.42, h: 0.52, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-sh', name: 'Saint Helena', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of Saint Helena',
    layers: [solid('tr-sh-bg', '#012169'), unionJackCanton('tr-sh-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Saint_Helena.svg', name: 'Coat of arms of Saint Helena', x: 0.75, y: 0.5, w: 0.42, h: 0.5, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-ac', name: 'Ascension Island', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of Ascension Island',
    layers: [solid('tr-ac-bg', '#012169'), unionJackCanton('tr-ac-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Ascension_Island.svg', name: 'Coat of arms of Ascension', x: 0.75, y: 0.5, w: 0.44, h: 0.52, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-ta', name: 'Tristan da Cunha', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of Tristan da Cunha',
    layers: [solid('tr-ta-bg', '#012169'), unionJackCanton('tr-ta-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_Tristan_da_Cunha.svg', name: 'Coat of arms of Tristan da Cunha', x: 0.75, y: 0.5, w: 0.46, h: 0.52, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-gs', name: 'South Georgia & South Sandwich', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with Coat of Arms of South Georgia',
    layers: [solid('tr-gs-bg', '#012169'), unionJackCanton('tr-gs-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_South_Georgia_and_the_South_Sandwich_Islands.svg', name: 'Coat of arms of SGSSI', x: 0.75, y: 0.5, w: 0.44, h: 0.52, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-io', name: 'British Indian Ocean Territory', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#FFFFFF',
    desc: 'Blue-white wavy ocean lines with Union Jack and palm crown',
    layers: [hStripes('tr-io-div', ['#FFFFFF', '#012169', '#FFFFFF', '#012169', '#FFFFFF', '#012169', '#FFFFFF', '#012169', '#FFFFFF', '#012169', '#FFFFFF']), unionJackCanton('tr-io-uj', 1, 2)],
    emblems: [{ file: 'File:Coat_of_arms_of_the_British_Indian_Ocean_Territory.svg', name: 'BIOT Palm & Crown', x: 0.75, y: 0.5, w: 0.36, h: 0.5, fallback: 'crown' }],
  }),
  makePreset({
    id: 'tr-je', name: 'Jersey', category: 'Territory', region: 'British', ratio: [3, 5], bg: '#FFFFFF',
    desc: 'White field with red saltire and crowned Plantagenet shield',
    layers: [saltire('tr-je-div', '#FFFFFF', '#E8112D', undefined, 0, 0.14)],
    emblems: [{ file: 'File:Coat_of_arms_of_Jersey.svg', name: 'Coat of arms of Jersey', x: 0.5, y: 0.2, w: 0.22, h: 0.26, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-gg', name: 'Guernsey', category: 'Territory', region: 'British', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Red St George cross charged with couped golden Norman cross',
    layers: [
      sCross('tr-gg-r', '#FFFFFF', '#E8112D', undefined, 0, 0.25),
      svgLayer({
        id: 'tr-gg-g',
        name: 'Golden Norman Cross',
        rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 18"><polygon points="8,0 12,0 11,1 11,8 19,8 20,7 20,11 19,10 11,10 11,17 12,18 8,18 9,17 9,10 1,10 0,11 0,7 1,8 9,8 9,1" fill="#F9DD16"/></svg>',
        viewBox: '0 0 20 18',
        x: 0.5,
        y: 0.5,
        width: 20 / 24,
        height: 18 / 24,
      }),
    ],
  }),
  makePreset({
    id: 'tr-im', name: 'Isle of Man', category: 'Territory', region: 'British', ratio: [1, 2], bg: '#CF142B',
    desc: 'Crimson field with golden armored Triskelion',
    layers: [solid('tr-im-bg', '#CF142B')],
    emblems: [{ file: 'File:Flag_of_the_Isle_of_Man.svg', localUrl: './emblems/isle-of-man-triskelion.svg', name: 'Triskelion (Three Legs of Man)', x: 0.5054, y: 0.5527, w: 0.6815, h: 0.679 }],
  }),

  // --- United States Territories (5) ---
  makePreset({
    id: 'tr-pr', name: 'Puerto Rico', category: 'Territory', region: 'United States', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Five red-white stripes with blue triangle and lone white star',
    layers: [chevron('tr-pr-div', ['#0050F0', '#ED0000', '#FFFFFF', '#ED0000', '#FFFFFF', '#ED0000'], 0.43), star('tr-pr-s', '#FFFFFF', 0.15, 0.5, 0.28)],
  }),
  makePreset({
    id: 'tr-gu', name: 'Guam', category: 'Territory', region: 'United States', ratio: [22, 41], bg: '#002868',
    desc: 'Dark blue red-bordered field with Seal of Guam',
    layers: [borderDiv('tr-gu-div', '#002868', '#BE0027', 0.06)],
    emblems: [{ file: 'File:Seal_of_Guam.svg', name: 'Seal of Guam', x: 0.5, y: 0.5, w: 0.44, h: 0.56, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-vi', name: 'US Virgin Islands', category: 'Territory', region: 'United States', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'White field with golden American eagle holding shield, olive, and arrows',
    layers: [solid('tr-vi-bg', '#FFFFFF')],
    emblems: [{ file: 'File:Flag_of_the_United_States_Virgin_Islands.svg', localUrl: './emblems/usvi-eagle.svg', name: 'USVI Eagle & Letters', x: 0.492, y: 0.5002, w: 1.3571, h: 0.8092 }],
  }),
  makePreset({
    id: 'tr-as', name: 'American Samoa', category: 'Territory', region: 'United States', ratio: [1, 2], bg: '#00205B',
    desc: 'Blue field with red-edged white wedge and bald eagle',
    layers: [solid('tr-as-bg', '#00205B'), svgLayer({ id: 'tr-as-w', name: 'Red-Edged Wedge', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><polygon points="0,50 200,0 200,100" fill="#BE0027"/><polygon points="22,50 200,8 200,92" fill="#FFFFFF"/></svg>', viewBox: '0 0 200 100', x: 0.5, y: 0.5, width: 2, height: 1, preserveAspectRatio: false })],
    emblems: [{ file: 'File:Flag_of_American_Samoa.svg', localUrl: './emblems/american-samoa-eagle.svg', name: 'Bald Eagle, Fue & Uatogi', x: 0.8243, y: 0.4764, w: 0.6514, h: 0.6648 }],
  }),
  makePreset({
    id: 'tr-mp', name: 'Northern Mariana Islands', category: 'Territory', region: 'United States', ratio: [2, 3], bg: '#0072CE',
    desc: 'Pacific blue field with latte stone, star, and mwar wreath',
    layers: [solid('tr-mp-bg', '#0072CE')],
    emblems: [{ file: 'File:Flag_of_the_Northern_Mariana_Islands.svg', localUrl: './emblems/cnmi-emblem.svg', name: 'Latte Stone, Star & Wreath', x: 0.5, y: 0.5006, w: 0.8547, h: 0.8375 }],
  }),

  // --- French Overseas Regions & Collectivities (12) ---
  makePreset({
    id: 'tr-pf', name: 'French Polynesia', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Red-white-red 1:2:1 stripes with Tahitian outrigger canoe emblem',
    layers: [hStripes('tr-pf-div', ['#CE1126', '#FFFFFF', '#CE1126'], [1, 2, 1])],
    emblems: [{ file: 'File:Coat_of_arms_of_French_Polynesia.svg', name: 'Emblem of French Polynesia', x: 0.5, y: 0.5, w: 0.42, h: 0.42, fallback: 'circle' }],
  }),
  makePreset({
    id: 'tr-nc', name: 'New Caledonia', category: 'Territory', region: 'French', ratio: [1, 2], bg: '#009543',
    desc: 'Blue-red-green stripes with golden disc and flèche faîtière',
    layers: [hStripes('tr-nc-div', ['#0035AD', '#ED4135', '#009543']), disc('tr-nc-d', '#FAE600', 0.35, 0.5, 0.66)],
    emblems: [{ file: 'File:Flag_of_FLNKS.svg', localUrl: './emblems/new-caledonia-fleche.svg', name: 'Flèche Faîtière', x: 0.3333, y: 0.5, w: 0.6712, h: 0.6712 }],
  }),
  makePreset({
    id: 'tr-wf', name: 'Wallis and Futuna', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#ED2939',
    desc: 'Crimson field with French tricolour canton and white saltire cross',
    layers: [solid('tr-wf-bg', '#ED2939'), svgLayer({ id: 'tr-wf-fr', name: 'Tricolour Canton', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect x="0" y="0" width="20" height="40" fill="#002395"/><rect x="20" y="0" width="20" height="40" fill="#FFFFFF"/><rect x="40" y="0" width="20" height="40" fill="#ED2939"/></svg>', viewBox: '0 0 60 40', x: 0.2, y: 0.2, width: 0.6, height: 0.4, preserveAspectRatio: false }), charge({ id: 'tr-wf-x', name: 'Maltese Saltire', chargeId: 'cross-maltese', fill: '#FFFFFF', x: 0.72, y: 0.5, width: 0.36, height: 0.36 })],
  }),
  makePreset({
    id: 'tr-pm', name: 'Saint Pierre and Miquelon', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#2B5CA8',
    desc: 'Blue ship field with Basque, Breton, and Norman hoist cantons',
    layers: [solid('tr-pm-bg', '#2B5CA8')],
    emblems: [{ file: 'File:Coat_of_arms_of_Saint_Pierre_and_Miquelon.svg', name: 'Arms of Saint-Pierre', x: 0.5, y: 0.5, w: 0.56, h: 0.62, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-bl', name: 'Saint Barthélemy', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'White field with Coat of Arms of Saint Barthélemy',
    layers: [solid('tr-bl-bg', '#FFFFFF')],
    emblems: [{ file: 'File:Flag_of_Saint_Barthélemy_(local).svg', localUrl: './emblems/saint-barthelemy-arms.svg', name: 'Arms of Saint Barthélemy', x: 0.5005, y: 0.5009, w: 1.0239, h: 0.9216 }],
  }),
  makePreset({
    id: 'tr-mf', name: 'Saint Martin', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#002395',
    desc: 'French tricolour (official flag of the Collectivity)',
    layers: [vStripes('tr-mf-div', ['#002395', '#FFFFFF', '#ED2939'])],
  }),
  makePreset({
    id: 'tr-gp', name: 'Guadeloupe', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#000000',
    desc: 'Unofficial heraldic banner with golden sun and fleur-de-lis chief',
    layers: [hStripes('tr-gp-div', ['#002395', '#000000'], [1, 2])],
    emblems: [{ file: 'File:Unofficial_flag_of_Guadeloupe_(local).svg', name: 'Guadeloupe Coat of Arms', x: 0.5, y: 0.55, w: 0.56, h: 0.62, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-mq', name: 'Martinique', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#000000',
    desc: 'Red hoist triangle with green over black stripes',
    layers: [chevron('tr-mq-div', ['#E1192D', '#009E49', '#000000'], 0.5)],
  }),
  makePreset({
    id: 'tr-gf', name: 'French Guiana', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#FCDD09',
    desc: 'Diagonal green and yellow banner with central red star',
    layers: [bend('tr-gf-div', ['#078930', '#FCDD09']), star('tr-gf-s', '#DA121A', 0.5, 0.5, 0.34)],
  }),
  makePreset({
    id: 'tr-re', name: 'Réunion', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#3366CC',
    desc: 'Lo Mahaveli blue field with red volcano triangle and golden sunbeams',
    layers: [solid('tr-re-bg', '#3366CC'), svgLayer({ id: 'tr-re-sun', name: 'Volcano & Rays', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100"><polygon points="75,50 0,0 24,0" fill="#FCDD09"/><polygon points="75,50 63,0 87,0" fill="#FCDD09"/><polygon points="75,50 126,0 150,0" fill="#FCDD09"/><polygon points="75,50 0,40 0,60" fill="#FCDD09"/><polygon points="75,50 150,40 150,60" fill="#FCDD09"/><polygon points="0,100 75,50 150,100" fill="#EF2B2D"/></svg>', viewBox: '0 0 150 100', x: 0.5, y: 0.5, width: 1.5, height: 1, preserveAspectRatio: false })],
  }),
  makePreset({
    id: 'tr-yt', name: 'Mayotte', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'White field with Coat of Arms of Mayotte',
    layers: [solid('tr-yt-bg', '#FFFFFF')],
    emblems: [{ file: 'File:Flag_of_Mayotte_(local).svg', localUrl: './emblems/mayotte-arms.svg', name: 'Arms of Mayotte', x: 0.5, y: 0.5003, w: 1.0361, h: 0.8281 }],
  }),
  makePreset({
    id: 'tr-tf', name: 'French Southern & Antarctic Lands', category: 'Territory', region: 'French', ratio: [2, 3], bg: '#002395',
    desc: 'Blue field with French canton and TAAF monogram stars',
    layers: [solid('tr-tf-bg', '#002395'), svgLayer({ id: 'tr-tf-fr', name: 'French Canton', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect x="0" y="0" width="20" height="40" fill="#002395"/><rect x="20" y="0" width="20" height="40" fill="#FFFFFF"/><rect x="40" y="0" width="20" height="40" fill="#ED2939"/></svg>', viewBox: '0 0 60 40', x: 0.2, y: 0.2, width: 0.6, height: 0.4, preserveAspectRatio: false }), star('tr-tf-s1', '#FFFFFF', 0.68, 0.72, 0.1), star('tr-tf-s2', '#FFFFFF', 0.76, 0.82, 0.1), star('tr-tf-s3', '#FFFFFF', 0.84, 0.72, 0.1), star('tr-tf-s4', '#FFFFFF', 0.76, 0.6, 0.1), star('tr-tf-s5', '#FFFFFF', 0.76, 0.48, 0.1)],
  }),

  // --- Dutch Caribbean (6) ---
  makePreset({
    id: 'tr-aw', name: 'Aruba', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#418FDE',
    desc: 'Sky blue field with two narrow gold stripes and red four-pointed star',
    layers: [hStripes('tr-aw-div', ['#418FDE', '#FFD100', '#418FDE', '#FFD100', '#418FDE'], [12, 1, 1, 1, 3]), star('tr-aw-s', '#EF3340', 0.16, 0.22, 0.24, 4)],
  }),
  makePreset({
    id: 'tr-cw', name: 'Curaçao', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#002B7F',
    desc: 'Blue field with yellow horizontal bar and two white stars',
    layers: [hStripes('tr-cw-div', ['#002B7F', '#F9E814', '#002B7F'], [5, 1, 2]), star('tr-cw-s1', '#FFFFFF', 0.16, 0.18, 0.16), star('tr-cw-s2', '#FFFFFF', 0.28, 0.34, 0.24)],
  }),
  makePreset({
    id: 'tr-sx', name: 'Sint Maarten', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#002B7F',
    desc: 'Red-blue bicolour with white hoist triangle and Coat of Arms',
    layers: [chevron('tr-sx-div', ['#FFFFFF', '#CF142B', '#002B7F'], 0.35)],
    emblems: [{ file: 'File:Coat_of_arms_of_Sint_Maarten.svg', name: 'Coat of arms of Sint Maarten', x: 0.13, y: 0.5, w: 0.26, h: 0.3, fallback: 'shield' }],
  }),
  makePreset({
    id: 'tr-bq-bo', name: 'Bonaire', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Yellow-blue diagonal with compass ring and red six-point star',
    layers: [
      sinister('tr-bq-bo-div', ['#F9E814', '#FFFFFF', '#012A87'], [1, 2, 3]),
      svgLayer({ id: 'tr-bq-bo-ring', name: 'Compass Ring', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="#000000" stroke-width="5"/><polygon points="50,4 56,18 44,18" fill="#000000"/><polygon points="50,96 56,82 44,82" fill="#000000"/><polygon points="4,50 18,44 18,56" fill="#000000"/><polygon points="96,50 82,44 82,56" fill="#000000"/></svg>', viewBox: '0 0 100 100', x: 0.24, y: 0.3, width: 0.38, height: 0.38 }),
      star('tr-bq-bo-s', '#DC171D', 0.24, 0.3, 0.2, 6),
    ],
  }),
  makePreset({
    id: 'tr-bq-sa', name: 'Saba', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#DC171D',
    desc: 'Red and blue triangles framing white diamond with golden star',
    layers: [hStripes('tr-bq-sa-div', ['#DC171D', '#012A87']), svgLayer({ id: 'tr-bq-sa-dia', name: 'White Diamond', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100"><polygon points="75,0 150,50 75,100 0,50" fill="#FFFFFF"/></svg>', viewBox: '0 0 150 100', x: 0.5, y: 0.5, width: 1.5, height: 1, preserveAspectRatio: false }), star('tr-bq-sa-s', '#F9E814', 0.5, 0.5, 0.36)],
  }),
  makePreset({
    id: 'tr-bq-se', name: 'Sint Eustatius', category: 'Territory', region: 'Dutch', ratio: [2, 3], bg: '#012A87',
    desc: 'Red-fimbriated blue panels with white diamond and Quill silhouette',
    layers: [quarterly('tr-bq-se-div', ['#012A87', '#012A87', '#012A87', '#012A87']), sCross('tr-bq-se-x', 'transparent', '#DC171D', undefined, 0, 0.06), svgLayer({ id: 'tr-bq-se-dia', name: 'White Diamond', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100"><polygon points="75,10 135,50 75,90 15,50" fill="#FFFFFF" stroke="#DC171D" stroke-width="5"/></svg>', viewBox: '0 0 150 100', x: 0.5, y: 0.5, width: 1.5, height: 1, preserveAspectRatio: false }), star('tr-bq-se-s', '#F9E814', 0.5, 0.36, 0.16)],
  }),

  // --- Nordic Autonomous Territories (3) ---
  makePreset({
    id: 'tr-gl', name: 'Greenland', category: 'Territory', region: 'Nordic', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Erfalasorput counterchanged white-red horizon and polar sun disc',
    layers: [hStripes('tr-gl-div', ['#FFFFFF', '#D00C33']), svgLayer({ id: 'tr-gl-disc', name: 'Counterchanged Disc', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M5,50 A45,45 0 0,1 95,50 Z" fill="#D00C33"/><path d="M5,50 A45,45 0 0,0 95,50 Z" fill="#FFFFFF"/></svg>', viewBox: '0 0 100 100', x: 0.39, y: 0.5, width: 0.67, height: 0.67 })],
  }),
  makePreset({
    id: 'tr-fo', name: 'Faroe Islands', category: 'Territory', region: 'Nordic', ratio: [8, 11], bg: '#FFFFFF',
    desc: 'Merkið white field with blue-fimbriated red Nordic cross',
    layers: [nordic('tr-fo-div', '#FFFFFF', '#ED2939', '#0065BD', 0.0625, 0.125, 0.364)],
  }),
  makePreset({
    id: 'tr-ax', name: 'Åland Islands', category: 'Territory', region: 'Nordic', ratio: [17, 26], bg: '#0064AD',
    desc: 'Blue field with yellow-fimbriated red Nordic cross',
    layers: [nordic('tr-ax-div', '#0064AD', '#D21034', '#FFD300', 0.07, 0.12, 0.36)],
  }),

  // --- Australia & New Zealand Territories (6) ---
  makePreset({
    id: 'tr-ck', name: 'Cook Islands', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#012169',
    desc: 'Blue Ensign with ring of 15 white stars',
    layers: [solid('tr-ck-bg', '#012169'), unionJackCanton('tr-ck-uj', 1, 2), svgLayer({ id: 'tr-ck-st', name: '15 Stars Circle', rawSvg: buildStarCircleSvg(15, '#FFFFFF', 36, 7.2), viewBox: '0 0 100 100', x: 0.75, y: 0.5, width: 0.62, height: 0.62 })],
  }),
  makePreset({
    id: 'tr-nu', name: 'Niue', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#FEDD00',
    desc: 'Golden yellow field with starred Union Jack canton',
    layers: [solid('tr-nu-bg', '#FEDD00'), unionJackCanton('tr-nu-uj', 1, 2), disc('tr-nu-d', '#012169', 0.25, 0.25, 0.15), star('tr-nu-s', '#FEDD00', 0.25, 0.25, 0.13)],
  }),
  makePreset({
    id: 'tr-tk', name: 'Tokelau', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#00247D',
    desc: 'Pacific blue field with yellow canoe sail and Southern Cross',
    layers: [solid('tr-tk-bg', '#00247D'), star('tr-tk-s1', '#FFFFFF', 0.18, 0.22, 0.11), star('tr-tk-s2', '#FFFFFF', 0.28, 0.42, 0.11), star('tr-tk-s3', '#FFFFFF', 0.18, 0.66, 0.11), star('tr-tk-s4', '#FFFFFF', 0.1, 0.42, 0.11)],
    emblems: [{ file: 'File:Flag_of_Tokelau.svg', localUrl: './emblems/tokelau-sail.svg', name: 'Polynesian Sail', x: 0.553, y: 0.51, w: 1.572, h: 0.894 }],
  }),
  makePreset({
    id: 'tr-nf', name: 'Norfolk Island', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#FFFFFF',
    desc: 'Green-white-green pale with Norfolk Island pine',
    layers: [vStripes('tr-nf-div', ['#007847', '#FFFFFF', '#007847'], [23, 28, 23])],
    emblems: [{ file: 'File:Flag_of_Norfolk_Island.svg', localUrl: './emblems/norfolk-pine.svg', name: 'Norfolk Island Pine', x: 0.5, y: 0.5, w: 0.5487, h: 0.8879 }],
  }),
  makePreset({
    id: 'tr-cx', name: 'Christmas Island', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#0021AD',
    desc: 'Blue-green diagonal with golden bosun bird, island map, and Southern Cross',
    layers: [
      bend('tr-cx-div', ['#0DB02B', '#0021AD']),
      disc('tr-cx-d', '#F7D116', 0.5, 0.5, 0.36),
      star('tr-cx-s1', '#FFFFFF', 0.175, 0.30, 0.13, 7),
      star('tr-cx-s2', '#FFFFFF', 0.175, 0.84, 0.13, 7),
      star('tr-cx-s3', '#FFFFFF', 0.06, 0.56, 0.13, 7),
      star('tr-cx-s4', '#FFFFFF', 0.285, 0.48, 0.13, 7),
      star('tr-cx-s5', '#FFFFFF', 0.22, 0.62, 0.085, 5),
    ],
    emblems: [{ file: 'File:Flag_of_Christmas_Island.svg', localUrl: './emblems/christmas.svg', name: 'Bosun Bird & Island Map', x: 0.5, y: 0.5, w: 2, h: 1 }],
  }),
  makePreset({
    id: 'tr-cc', name: 'Cocos (Keeling) Islands', category: 'Territory', region: 'Australia & NZ', ratio: [1, 2], bg: '#006600',
    desc: 'Green field with golden palm disc, crescent, and Southern Cross',
    layers: [
      solid('tr-cc-bg', '#006600'),
      disc('tr-cc-d', '#FFCC00', 0.2, 0.28, 0.34),
      svgLayer({ id: 'tr-cc-palm', name: 'Coconut Palm', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M46 82 C44 62 47 46 50 36 C53 46 56 62 54 82 Z" fill="#5A3918"/><path d="M50 38 C34 26 20 30 16 40 C28 36 38 38 50 42 Z M50 38 C32 16 18 14 14 20 C26 22 38 28 50 40 Z M50 38 C66 26 80 30 84 40 C72 36 62 38 50 42 Z M50 38 C68 16 82 14 86 20 C74 22 62 28 50 40 Z M50 36 C42 16 50 10 58 14 C52 22 52 30 50 36 Z" fill="#006600"/></svg>', viewBox: '0 0 100 100', x: 0.2, y: 0.28, width: 0.26, height: 0.26 }),
      crescent('tr-cc-cr', '#FFCC00', 0.48, 0.52, 0.44),
      star('tr-cc-s1', '#FFCC00', 0.78, 0.20, 0.14, 7),
      star('tr-cc-s2', '#FFCC00', 0.78, 0.84, 0.14, 7),
      star('tr-cc-s3', '#FFCC00', 0.67, 0.49, 0.14, 7),
      star('tr-cc-s4', '#FFCC00', 0.88, 0.41, 0.14, 7),
      star('tr-cc-s5', '#FFCC00', 0.82, 0.60, 0.09, 5),
    ],
  }),

  // --- Other Special Regions & Territories (9) ---
  makePreset({
    id: 'tr-hk', name: 'Hong Kong', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#DE2910',
    desc: 'Crimson field with five-petaled white Bauhinia blakeana flower',
    layers: [solid('tr-hk-bg', '#DE2910')],
    emblems: [{ file: 'File:Flag_of_Hong_Kong.svg', localUrl: './emblems/hong-kong-bauhinia.svg', name: 'Bauhinia Emblem', x: 0.4824, y: 0.5424, w: 0.6707, h: 0.6872 }],
  }),
  makePreset({
    id: 'tr-mo', name: 'Macau', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#00785E',
    desc: 'Teal green field with white lotus blossom and bridge under five stars',
    layers: [
      solid('tr-mo-bg', '#00785E'),
      star('tr-mo-s1', '#FFDE23', 0.5, 0.244, 0.11),
      star('tr-mo-s2', '#FFDE23', 0.402, 0.29, 0.076, 5, -35),
      star('tr-mo-s3', '#FFDE23', 0.598, 0.29, 0.076, 5, 35),
      star('tr-mo-s4', '#FFDE23', 0.345, 0.372, 0.076, 5, -65),
      star('tr-mo-s5', '#FFDE23', 0.655, 0.372, 0.076, 5, 65),
    ],
    emblems: [{ file: 'File:Flag_of_Macau.svg', localUrl: './emblems/macau-lotus.svg', name: 'Macau Lotus Emblem', x: 0.5, y: 0.5495, w: 0.6042, h: 0.4688 }],
  }),
  makePreset({
    id: 'tr-tw', name: 'Taiwan (ROC)', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#FE0000',
    desc: 'Crimson field with Blue Sky, White Sun canton',
    layers: [solid('tr-tw-bg', '#FE0000'), cantonDiv('tr-tw-can', '#000095', 0.5, 0.5), star('tr-tw-sun', '#FFFFFF', 0.25, 0.25, 0.36, 12)],
  }),
  makePreset({
    id: 'tr-xk', name: 'Kosovo', category: 'Territory', region: 'Other', ratio: [5, 7], bg: '#244AA5',
    desc: 'Blue field with golden silhouette of Kosovo and six white stars',
    layers: [
      solid('tr-xk-bg', '#244AA5'),
      star('tr-xk-s1', '#FFFFFF', 0.249, 0.262, 0.115),
      star('tr-xk-s2', '#FFFFFF', 0.342, 0.214, 0.115),
      star('tr-xk-s3', '#FFFFFF', 0.449, 0.19, 0.115),
      star('tr-xk-s4', '#FFFFFF', 0.551, 0.19, 0.115),
      star('tr-xk-s5', '#FFFFFF', 0.658, 0.214, 0.115),
      star('tr-xk-s6', '#FFFFFF', 0.751, 0.262, 0.115),
    ],
    emblems: [{ file: 'File:Flag_of_Kosovo.svg', localUrl: './emblems/kosovo-map.svg', name: 'Kosovo Map', x: 0.508, y: 0.5829, w: 0.5649, h: 0.5672 }],
  }),
  makePreset({
    id: 'tr-eh', name: 'Western Sahara (SADR)', category: 'Territory', region: 'Other', ratio: [1, 2], bg: '#FFFFFF',
    desc: 'Pan-Arab tricolour with red hoist triangle, crescent, and star',
    layers: [chevron('tr-eh-div', ['#C4111B', '#000000', '#FFFFFF', '#007A3D'], 0.35), charge({ id: 'tr-eh-c', name: 'Crescent & Star', chargeId: 'crescent-star', fill: '#C4111B', secondaryFill: '#C4111B', x: 0.5, y: 0.5, width: 0.28, height: 0.28 })],
  }),
  makePreset({
    id: 'tr-aq', name: 'Antarctica (True South)', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#1B2F5B',
    desc: 'Navy over white stripes with diamond compass peak',
    layers: [hStripes('tr-aq-div', ['#1B2F5B', '#FFFFFF']), svgLayer({ id: 'tr-aq-p', name: 'Compass Diamond', rawSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 100"><polygon points="75,10 102,50 75,38 48,50" fill="#FFFFFF"/><polygon points="75,90 102,50 75,38 48,50" fill="#1B2F5B"/></svg>', viewBox: '0 0 150 100', x: 0.5, y: 0.5, width: 1.5, height: 1, preserveAspectRatio: false })],
  }),
  makePreset({
    id: 'tr-ps-g', name: 'Kurdistan Region', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#FFFFFF',
    desc: 'Red-white-green tricolour with 21-rayed golden sun',
    layers: [hStripes('tr-krd-div', ['#ED2024', '#FFFFFF', '#278E43']), star('tr-krd-sun', '#FEBD11', 0.5, 0.5, 0.44, 21)],
  }),
  makePreset({
    id: 'tr-tw-t', name: 'Tibet (Historical/Autonomous)', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#0000FF',
    desc: 'Snow Mountain & Sun rays banner with twin snow lions',
    layers: [solid('tr-tib-bg', '#FFFFFF')],
    emblems: [{ file: 'File:Flag_of_Tibet.svg', localUrl: './emblems/tibet-emblem.svg', name: 'Tibetan Snow Lion Banner', x: 0.5, y: 0.5, w: 1.6, h: 1 }],
  }),
  makePreset({
    id: 'tr-zz', name: 'Zanzibar', category: 'Territory', region: 'Other', ratio: [2, 3], bg: '#00A3DD',
    desc: 'Blue-black-green tricolour with Tanzanian canton',
    layers: [
      hStripes('tr-zz-div', ['#00A3DD', '#000000', '#1EB53A']),
      svgLayer({
        id: 'tr-zz-can',
        name: 'Flag of Tanzania Canton',
        rawSvg:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 48">' +
          '<rect width="72" height="48" fill="#1EB53A"/>' +
          '<polygon points="0,48 72,48 72,0" fill="#00A3DD"/>' +
          '<polygon points="0,36.58 54.87,0 72,0 72,11.42 17.13,48 0,48" fill="#FCD116"/>' +
          '<polygon points="0,40.19 60.28,0 72,0 72,7.81 11.72,48 0,48" fill="#000000"/>' +
          '</svg>',
        viewBox: '0 0 72 48',
        x: 1 / 6,
        y: 1 / 6,
        width: 0.5,
        height: 1 / 3,
        preserveAspectRatio: false,
      }),
    ],
  }),
];
