import type {
  ChargeLayer,
  DivisionLayer,
  FlagLayer,
  FlagPreset,
  ShapeLayer,
  ShieldLayer,
  SvgLayer,
  TextLayer,
} from '../types/flag';

function div(partial: Partial<DivisionLayer> & { id: string; name: string; kind: DivisionLayer['kind']; colors: string[] }): DivisionLayer {
  return {
    type: 'division',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    crossThickness: 0.18,
    crossOffset: 0.36,
    cantonWidth: 0.44,
    cantonHeight: 0.52,
    chevronDepth: 0.42,
    rayCount: 16,
    rayCenterX: 0.4,
    rayCenterY: 0.5,
    borderWidth: 0.08,
    ...partial,
  };
}

function shape(partial: Partial<ShapeLayer> & { id: string; name: string; shape: ShapeLayer['shape']; fill: string }): ShapeLayer {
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

function charge(partial: Partial<ChargeLayer> & { id: string; name: string; chargeId: string; fill: string }): ChargeLayer {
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

function shield(partial: Partial<ShieldLayer> & { id: string; name: string }): ShieldLayer {
  return {
    type: 'shield',
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: 'normal',
    x: 0.5,
    y: 0.5,
    width: 0.38,
    height: 0.46,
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

function svgLayer(partial: Partial<SvgLayer> & { id: string; name: string; rawSvg: string; viewBox: string }): SvgLayer {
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

function textLayer(partial: Partial<TextLayer> & { id: string; name: string; text: string }): TextLayer {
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
    fontSize: 44,
    fontWeight: 700,
    letterSpacing: 3,
    fill: '#FACC15',
    stroke: '#111827',
    strokeWidth: 0,
    arcRadius: 0,
    ...partial,
  };
}

function buildUs50StarsSvg(): string {
  const stars: string[] = [];
  const starPath = (cx: number, cy: number, r: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.38;
      const a = ((-90 + i * 36) * Math.PI) / 180;
      pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${pts.join(' ')}" fill="#FFFFFF" />`;
  };
  for (let row = 0; row < 9; row++) {
    const isEvenRow = row % 2 === 0;
    const cols = isEvenRow ? 6 : 5;
    const y = 11 + row * 9.75;
    for (let col = 0; col < cols; col++) {
      const x = isEvenRow ? 10 + col * 16 : 18 + col * 16;
      stars.push(starPath(x, y, 3.8));
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${stars.join('')}</svg>`;
}

function buildEuStarsSvg(): string {
  const stars: string[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = ((i * 30 - 90) * Math.PI) / 180;
    const cx = 50 + 36 * Math.cos(angle);
    const cy = 50 + 36 * Math.sin(angle);
    const pts: string[] = [];
    for (let j = 0; j < 10; j++) {
      const rad = j % 2 === 0 ? 6.2 : 2.4;
      const a = ((-90 + j * 36) * Math.PI) / 180;
      pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
    }
    stars.push(`<polygon points="${pts.join(' ')}" fill="#FFCC00" />`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${stars.join('')}</svg>`;
}

export const FLAG_PRESETS: FlagPreset[] = [
  {
    id: 'preset-royal-heraldic',
    name: 'Royal Sovereign Standard',
    category: 'Heraldic',
    description: 'Quarterly royal banner with a crowned heater escutcheon',
    document: {
      name: 'Royal Sovereign Standard',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#003087',
      layers: [
        div({
          id: 'p-rh-div',
          name: 'Quarterly Field',
          kind: 'quarterly',
          colors: ['#C8102E', '#003087', '#003087', '#C8102E'],
        }),
        charge({
          id: 'p-rh-fleur-1',
          name: 'Canton Fleur-de-lis',
          chargeId: 'fleur-de-lis',
          fill: '#FACC15',
          x: 0.25,
          y: 0.25,
          width: 0.22,
          height: 0.22,
        }),
        charge({
          id: 'p-rh-fleur-2',
          name: 'Fly Fleur-de-lis',
          chargeId: 'fleur-de-lis',
          fill: '#FACC15',
          x: 0.75,
          y: 0.75,
          width: 0.22,
          height: 0.22,
        }),
        charge({
          id: 'p-rh-lion-1',
          name: 'Rampant Lion (Fly)',
          chargeId: 'lion-rampant',
          fill: '#FACC15',
          secondaryFill: '#C8102E',
          x: 0.75,
          y: 0.25,
          width: 0.22,
          height: 0.22,
        }),
        charge({
          id: 'p-rh-lion-2',
          name: 'Rampant Lion (Base)',
          chargeId: 'lion-rampant',
          fill: '#FACC15',
          secondaryFill: '#C8102E',
          x: 0.25,
          y: 0.75,
          width: 0.22,
          height: 0.22,
        }),
        shield({
          id: 'p-rh-shield',
          name: 'Central Escutcheon',
          shieldStyle: 'heater',
          division: 'per-pale',
          colors: ['#FFFFFF', '#003087'],
          borderColor: '#FACC15',
          borderWidth: 5,
          innerChargeId: 'eagle-displayed',
          innerChargeColor: '#C8102E',
          innerChargeScale: 0.54,
          x: 0.5,
          y: 0.53,
          width: 0.34,
          height: 0.42,
        }),
        charge({
          id: 'p-rh-crown',
          name: 'Sovereign Crown',
          chargeId: 'crown-royal',
          fill: '#FACC15',
          secondaryFill: '#C8102E',
          x: 0.5,
          y: 0.21,
          width: 0.2,
          height: 0.2,
        }),
      ],
    },
  },
  {
    id: 'preset-usa',
    name: 'United States',
    category: 'National',
    description: '13 alternating stripes with 50-star blue canton',
    document: {
      name: 'United States',
      ratioW: 10,
      ratioH: 19,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({
          id: 'p-us-stripes',
          name: '13 Stripes',
          kind: 'horizontal-stripes',
          colors: [
            '#B22234', '#FFFFFF', '#B22234', '#FFFFFF', '#B22234', '#FFFFFF',
            '#B22234', '#FFFFFF', '#B22234', '#FFFFFF', '#B22234', '#FFFFFF', '#B22234',
          ],
        }),
        div({
          id: 'p-us-canton',
          name: 'Blue Canton',
          kind: 'canton',
          colors: ['transparent', '#3C3B6E'],
          cantonWidth: 0.4,
          cantonHeight: 7 / 13,
        }),
        svgLayer({
          id: 'p-us-stars',
          name: '50-Star Field',
          rawSvg: buildUs50StarsSvg(),
          viewBox: '0 0 100 100',
          x: 0.2,
          y: 7 / 26,
          width: 0.72,
          height: 0.49,
          preserveAspectRatio: false,
        }),
      ],
    },
  },
  {
    id: 'preset-uk',
    name: 'United Kingdom',
    category: 'National',
    description: 'Union Jack with fimbriated saltire and St George cross',
    document: {
      name: 'United Kingdom',
      ratioW: 1,
      ratioH: 2,
      cut: 'rectangle',
      backgroundColor: '#012169',
      layers: [
        div({
          id: 'p-uk-saltire-w',
          name: 'St Andrew Saltire',
          kind: 'saltire',
          colors: ['#012169', '#FFFFFF'],
          crossThickness: 0.22,
        }),
        div({
          id: 'p-uk-saltire-r',
          name: 'St Patrick Saltire',
          kind: 'saltire',
          colors: ['transparent', '#C8102E'],
          crossThickness: 0.09,
        }),
        div({
          id: 'p-uk-cross',
          name: 'St George Cross',
          kind: 'symmetric-cross',
          colors: ['transparent', '#C8102E'],
          crossThickness: 0.2,
          fimbriationColor: '#FFFFFF',
          fimbriationWidth: 0.06,
        }),
      ],
    },
  },
  {
    id: 'preset-france',
    name: 'France',
    category: 'National',
    description: 'Classic vertical tricolour',
    document: {
      name: 'France',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({
          id: 'p-fr-div',
          name: 'Tricolour',
          kind: 'vertical-stripes',
          colors: ['#002395', '#FFFFFF', '#ED2939'],
        }),
      ],
    },
  },
  {
    id: 'preset-germany',
    name: 'Germany',
    category: 'National',
    description: 'Black, red, and gold horizontal tricolour',
    document: {
      name: 'Germany',
      ratioW: 3,
      ratioH: 5,
      cut: 'rectangle',
      backgroundColor: '#000000',
      layers: [
        div({
          id: 'p-de-div',
          name: 'Federal Tricolour',
          kind: 'horizontal-stripes',
          colors: ['#000000', '#DD0000', '#FFCE00'],
        }),
      ],
    },
  },
  {
    id: 'preset-japan',
    name: 'Japan',
    category: 'National',
    description: 'Nisshoki crimson sun disc on white field',
    document: {
      name: 'Japan',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({ id: 'p-jp-bg', name: 'White Field', kind: 'solid', colors: ['#FFFFFF'] }),
        shape({
          id: 'p-jp-sun',
          name: 'Sun Disc',
          shape: 'circle',
          fill: '#BC002D',
          x: 0.5,
          y: 0.5,
          width: 0.6,
          height: 0.6,
        }),
      ],
    },
  },
  {
    id: 'preset-canada',
    name: 'Canada',
    category: 'National',
    description: '1:2:1 Canadian pale with central crimson maple leaf',
    document: {
      name: 'Canada',
      ratioW: 1,
      ratioH: 2,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({
          id: 'p-ca-pale',
          name: 'Canadian Pale (1:2:1)',
          kind: 'vertical-stripes',
          colors: ['#D80621', '#FFFFFF', '#D80621'],
          weights: [1, 2, 1],
        }),
        charge({
          id: 'p-ca-leaf',
          name: 'Maple Leaf',
          chargeId: 'maple-leaf',
          fill: '#D80621',
          x: 0.5,
          y: 0.5,
          width: 0.72,
          height: 0.72,
        }),
      ],
    },
  },
  {
    id: 'preset-sweden',
    name: 'Sweden',
    category: 'National',
    description: 'Nordic gold cross on cobalt blue field',
    document: {
      name: 'Sweden',
      ratioW: 5,
      ratioH: 8,
      cut: 'rectangle',
      backgroundColor: '#006AA7',
      layers: [
        div({
          id: 'p-se-cross',
          name: 'Nordic Cross',
          kind: 'nordic-cross',
          colors: ['#006AA7', '#FECC02'],
          crossThickness: 0.2,
          crossOffset: 0.36,
        }),
      ],
    },
  },
  {
    id: 'preset-norway',
    name: 'Norway',
    category: 'National',
    description: 'Fimbriated indigo Nordic cross on crimson field',
    document: {
      name: 'Norway',
      ratioW: 8,
      ratioH: 11,
      cut: 'rectangle',
      backgroundColor: '#BA0C2F',
      layers: [
        div({
          id: 'p-no-cross',
          name: 'Fimbriated Nordic Cross',
          kind: 'nordic-cross',
          colors: ['#BA0C2F', '#00205B'],
          crossThickness: 0.125,
          crossOffset: 0.36,
          fimbriationColor: '#FFFFFF',
          fimbriationWidth: 0.0625,
        }),
      ],
    },
  },
  {
    id: 'preset-switzerland',
    name: 'Switzerland',
    category: 'National',
    description: 'Square crimson field with central Greek cross',
    document: {
      name: 'Switzerland',
      ratioW: 1,
      ratioH: 1,
      cut: 'rectangle',
      backgroundColor: '#DA291C',
      layers: [
        div({ id: 'p-ch-bg', name: 'Crimson Field', kind: 'solid', colors: ['#DA291C'] }),
        charge({
          id: 'p-ch-cross',
          name: 'Swiss Cross',
          chargeId: 'cross-greek',
          fill: '#FFFFFF',
          x: 0.5,
          y: 0.5,
          width: 0.65,
          height: 0.65,
        }),
      ],
    },
  },
  {
    id: 'preset-eu',
    name: 'European Union',
    category: 'Regional',
    description: 'Circle of twelve golden stars on azure',
    document: {
      name: 'European Union',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#003399',
      layers: [
        div({ id: 'p-eu-bg', name: 'Azure Field', kind: 'solid', colors: ['#003399'] }),
        svgLayer({
          id: 'p-eu-stars',
          name: 'Circle of 12 Stars',
          rawSvg: buildEuStarsSvg(),
          viewBox: '0 0 100 100',
          x: 0.5,
          y: 0.5,
          width: 0.68,
          height: 0.68,
        }),
      ],
    },
  },
  {
    id: 'preset-brazil',
    name: 'Brazil',
    category: 'National',
    description: 'Green field, yellow diamond, celestial blue globe',
    document: {
      name: 'Brazil',
      ratioW: 7,
      ratioH: 10,
      cut: 'rectangle',
      backgroundColor: '#009739',
      layers: [
        div({ id: 'p-br-bg', name: 'Emerald Field', kind: 'solid', colors: ['#009739'] }),
        shape({
          id: 'p-br-diamond',
          name: 'Gold Lozenge',
          shape: 'polygon',
          points: 4,
          fill: '#FEDD00',
          x: 0.5,
          y: 0.5,
          width: 1.12,
          height: 0.72,
        }),
        shape({
          id: 'p-br-globe',
          name: 'Celestial Globe',
          shape: 'circle',
          fill: '#012169',
          x: 0.5,
          y: 0.5,
          width: 0.5,
          height: 0.5,
        }),
        textLayer({
          id: 'p-br-motto',
          name: 'Globe Motto',
          text: 'ORDEM E PROGRESSO',
          fontFamily: 'Inter',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 2,
          fill: '#FFFFFF',
          x: 0.5,
          y: 0.5,
          width: 0.5,
          height: 0.08,
          rotation: 8,
        }),
      ],
    },
  },
  {
    id: 'preset-south-africa',
    name: 'South Africa',
    category: 'National',
    description: 'Fimbriated green pall with black hoist triangle',
    document: {
      name: 'South Africa',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({
          id: 'p-za-pall',
          name: 'Rainbow Pall',
          kind: 'pall',
          colors: ['#007749', '#000000', '#E03C31', '#001489'],
          crossThickness: 0.2,
          chevronDepth: 0.44,
          fimbriationColor: '#FFFFFF',
          fimbriationWidth: 0.06,
        }),
      ],
    },
  },
  {
    id: 'preset-turkey',
    name: 'Turkey',
    category: 'National',
    description: 'Crimson field with white star and crescent',
    document: {
      name: 'Turkey',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#E30A17',
      layers: [
        div({ id: 'p-tr-bg', name: 'Crimson Field', kind: 'solid', colors: ['#E30A17'] }),
        charge({
          id: 'p-tr-crescent',
          name: 'Crescent & Star',
          chargeId: 'crescent-star',
          fill: '#FFFFFF',
          secondaryFill: '#FFFFFF',
          x: 0.43,
          y: 0.5,
          width: 0.55,
          height: 0.55,
        }),
      ],
    },
  },
  {
    id: 'preset-greece',
    name: 'Greece',
    category: 'National',
    description: '9 alternating stripes with cross canton',
    document: {
      name: 'Greece',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#0D5EAF',
      layers: [
        div({
          id: 'p-gr-stripes',
          name: '9 Blue & White Stripes',
          kind: 'horizontal-stripes',
          colors: [
            '#0D5EAF', '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF',
            '#FFFFFF', '#0D5EAF', '#FFFFFF', '#0D5EAF',
          ],
        }),
        div({
          id: 'p-gr-canton',
          name: 'Cross Canton',
          kind: 'canton',
          colors: ['transparent', '#0D5EAF'],
          cantonWidth: 10 / 27,
          cantonHeight: 5 / 9,
        }),
        charge({
          id: 'p-gr-cross',
          name: 'Canton Cross',
          chargeId: 'cross-greek',
          fill: '#FFFFFF',
          x: 5 / 27,
          y: 5 / 18,
          width: 0.56,
          height: 0.56,
          clipToCanton: true,
        }),
      ],
    },
  },
  {
    id: 'preset-czechia',
    name: 'Czechia',
    category: 'National',
    description: 'Bicolour white and red with royal blue hoist triangle',
    document: {
      name: 'Czechia',
      ratioW: 2,
      ratioH: 3,
      cut: 'rectangle',
      backgroundColor: '#FFFFFF',
      layers: [
        div({
          id: 'p-cz-div',
          name: 'Hoist Chevron & Bicolour',
          kind: 'chevron',
          colors: ['#11457E', '#FFFFFF', '#D7141A'],
          chevronDepth: 0.5,
        }),
      ],
    },
  },
  {
    id: 'preset-jamaica',
    name: 'Jamaica',
    category: 'National',
    description: 'Per saltire green & black with gold St Andrew cross',
    document: {
      name: 'Jamaica',
      ratioW: 1,
      ratioH: 2,
      cut: 'rectangle',
      backgroundColor: '#009B3A',
      layers: [
        div({
          id: 'p-jm-quarters',
          name: 'Saltire Quarters',
          kind: 'per-saltire',
          colors: ['#009B3A', '#000000', '#009B3A', '#000000'],
        }),
        div({
          id: 'p-jm-saltire',
          name: 'Gold Saltire',
          kind: 'saltire',
          colors: ['transparent', '#FED100'],
          crossThickness: 0.16,
        }),
      ],
    },
  },
  {
    id: 'preset-naval-swallowtail',
    name: 'Admiralty Swallowtail Ensign',
    category: 'Naval',
    description: 'Swallowtail Nordic ensign with naval anchor and wreath',
    document: {
      name: 'Admiralty Swallowtail Ensign',
      ratioW: 1,
      ratioH: 2,
      cut: 'swallowtail-tongue',
      backgroundColor: '#00205B',
      layers: [
        div({
          id: 'p-ns-cross',
          name: 'Nordic Cross',
          kind: 'nordic-cross',
          colors: ['#00205B', '#FACC15'],
          crossThickness: 0.18,
          crossOffset: 0.34,
          fimbriationColor: '#FFFFFF',
          fimbriationWidth: 0.04,
        }),
        charge({
          id: 'p-ns-wreath',
          name: 'Laurel Wreath',
          chargeId: 'laurel-wreath',
          fill: '#FACC15',
          x: 0.34,
          y: 0.5,
          width: 0.38,
          height: 0.38,
        }),
        charge({
          id: 'p-ns-anchor',
          name: 'Naval Anchor',
          chargeId: 'anchor',
          fill: '#FFFFFF',
          x: 0.34,
          y: 0.5,
          width: 0.24,
          height: 0.24,
        }),
      ],
    },
  },
];

export const DEFAULT_LAYERS: FlagLayer[] = FLAG_PRESETS[0].document.layers;
