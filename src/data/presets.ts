import type { FlagLayer, FlagPreset } from '../types/flag';
import { FEATURED_PRESETS } from './presets/featured';
import { COUNTRY_PRESETS } from './presets/countries';
import { TERRITORY_PRESETS } from './presets/territories';
import { SUBDIVISION_PRESETS } from './presets/subdivisions';
import { HISTORICAL_PRESETS } from './presets/historical';

export {
  FEATURED_PRESETS,
  COUNTRY_PRESETS,
  TERRITORY_PRESETS,
  SUBDIVISION_PRESETS,
  HISTORICAL_PRESETS,
};

export const FLAG_PRESETS: FlagPreset[] = [
  ...FEATURED_PRESETS,
  ...COUNTRY_PRESETS,
  ...TERRITORY_PRESETS,
  ...SUBDIVISION_PRESETS,
  ...HISTORICAL_PRESETS,
];

export const DEFAULT_LAYERS: FlagLayer[] = FLAG_PRESETS[0].document.layers;
