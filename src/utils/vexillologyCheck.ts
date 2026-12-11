import type { FlagDocument } from '../types/flag';
import { normalizeHexColor } from './svgProcessor';

export interface VexillologyReport {
  score: number;
  colors: string[];
  hasText: boolean;
  layerCount: number;
  tips: { kind: 'good' | 'warn'; text: string }[];
}

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function isMetalColor(hex: string): boolean {
  return hexLuminance(hex) > 0.62;
}

export function analyzeFlagDesign(doc: FlagDocument): VexillologyReport {
  const colorsSet = new Set<string>();
  let hasText = false;
  let visibleCount = 0;

  for (const layer of doc.layers) {
    if (!layer.visible) continue;
    visibleCount += 1;

    if (layer.type === 'division') {
      for (const c of layer.colors) {
        const hex = normalizeHexColor(c);
        if (hex) colorsSet.add(hex);
      }
      if (layer.fimbriationColor) {
        const hex = normalizeHexColor(layer.fimbriationColor);
        if (hex) colorsSet.add(hex);
      }
    } else if (layer.type === 'shape') {
      const f = normalizeHexColor(layer.fill);
      if (f) colorsSet.add(f);
      if (layer.strokeWidth > 0) {
        const s = normalizeHexColor(layer.stroke);
        if (s) colorsSet.add(s);
      }
    } else if (layer.type === 'charge') {
      const f = normalizeHexColor(layer.fill);
      if (f) colorsSet.add(f);
    } else if (layer.type === 'shield') {
      for (const c of layer.colors) {
        const hex = normalizeHexColor(c);
        if (hex) colorsSet.add(hex);
      }
      if (layer.borderWidth > 0) {
        const b = normalizeHexColor(layer.borderColor);
        if (b) colorsSet.add(b);
      }
    } else if (layer.type === 'text') {
      hasText = true;
      const f = normalizeHexColor(layer.fill);
      if (f) colorsSet.add(f);
    } else if (layer.type === 'svg') {
      for (const mapped of Object.values(layer.colorMap)) {
        const hex = normalizeHexColor(mapped);
        if (hex) colorsSet.add(hex);
      }
    }
  }

  if (colorsSet.size === 0) {
    const bg = normalizeHexColor(doc.backgroundColor);
    if (bg) colorsSet.add(bg);
  }

  const colors = Array.from(colorsSet);
  const tips: VexillologyReport['tips'] = [];
  let score = 100;

  if (colors.length <= 3) {
    tips.push({ kind: 'good', text: `Clean palette (${colors.length} colors) — bold at a distance.` });
  } else if (colors.length <= 5) {
    score -= 8;
    tips.push({ kind: 'good', text: `Balanced ${colors.length}-color palette.` });
  } else {
    score -= 22;
    tips.push({
      kind: 'warn',
      text: `${colors.length} colors used — NAVA recommends 2–3 contrasting colors.`,
    });
  }

  // Rule of Tincture check: compare base division primary color with first emblem
  const firstDiv = doc.layers.find((l) => l.visible && l.type === 'division');
  const firstEmblem = doc.layers.find((l) => l.visible && (l.type === 'charge' || l.type === 'shape'));
  if (firstDiv && firstDiv.type === 'division' && firstEmblem) {
    const bgHex = normalizeHexColor(firstDiv.colors[0] || doc.backgroundColor);
    const fgHex =
      firstEmblem.type === 'charge'
        ? normalizeHexColor(firstEmblem.fill)
        : firstEmblem.type === 'shape'
          ? normalizeHexColor(firstEmblem.fill)
          : null;
    if (bgHex && fgHex && bgHex !== fgHex) {
      const bgMetal = isMetalColor(bgHex);
      const fgMetal = isMetalColor(fgHex);
      if (bgMetal === fgMetal) {
        score -= 14;
        tips.push({
          kind: 'warn',
          text: bgMetal
            ? 'Rule of Tincture: light/metal charge on light field reduces contrast.'
            : 'Rule of Tincture: dark/color charge on dark field — try Gold or White.',
        });
      } else {
        tips.push({
          kind: 'good',
          text: 'Strong Rule of Tincture contrast (metal vs. color).',
        });
      }
    }
  }

  if (hasText) {
    score -= 12;
    tips.push({
      kind: 'warn',
      text: 'Contains lettering — verify legibility in the small-scale preview.',
    });
  } else {
    tips.push({ kind: 'good', text: 'No tiny lettering — reads clearly when flying.' });
  }

  return {
    score: Math.max(40, Math.min(100, score)),
    colors,
    hasText,
    layerCount: visibleCount,
    tips,
  };
}
