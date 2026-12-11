export interface ParsedSvgResult {
  ok: true;
  sanitizedSvg: string;
  innerMarkup: string;
  viewBox: string;
  detectedColors: string[];
  aspectRatio: number;
}

export interface ParsedSvgError {
  ok: false;
  error: string;
}

const NAMED_COLORS: Record<string, string> = {
  black: '#000000',
  white: '#FFFFFF',
  red: '#FF0000',
  green: '#008000',
  blue: '#0000FF',
  yellow: '#FFFF00',
  gold: '#FFD700',
  silver: '#C0C0C0',
  navy: '#000080',
  maroon: '#800000',
  purple: '#800080',
  orange: '#FFA500',
  crimson: '#DC143C',
  gray: '#808080',
  grey: '#808080',
  cyan: '#00FFFF',
  magenta: '#FF00FF',
  teal: '#008080',
  olive: '#808000',
};

export function normalizeHexColor(raw: string): string | null {
  const val = raw.trim().toLowerCase();
  if (!val || val === 'none' || val === 'transparent' || val === 'currentcolor' || val.startsWith('url(')) {
    return null;
  }
  if (NAMED_COLORS[val]) return NAMED_COLORS[val];
  if (/^#[0-9a-f]{6}$/i.test(val)) {
    return val.toUpperCase();
  }
  if (/^#[0-9a-f]{3}$/i.test(val)) {
    const r = val[1];
    const g = val[2];
    const b = val[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^#[0-9a-f]{8}$/i.test(val)) {
    return val.slice(0, 7).toUpperCase();
  }
  const rgbMatch = val.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    const r = Math.min(255, Number(rgbMatch[1])).toString(16).padStart(2, '0');
    const g = Math.min(255, Number(rgbMatch[2])).toString(16).padStart(2, '0');
    const b = Math.min(255, Number(rgbMatch[3])).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`.toUpperCase();
  }
  return null;
}

function wrapBareSvgSnippet(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/<svg[\s>]/i.test(trimmed)) {
    return trimmed;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${trimmed}</svg>`;
}

function parseNumericDim(val: string | null): number | null {
  if (!val) return null;
  const m = val.trim().match(/^([0-9]+(?:\.[0-9]+)?)/);
  return m ? Number(m[1]) : null;
}

function namespaceIds(svgEl: Element, prefix: string): void {
  const idMap = new Map<string, string>();
  const allEls = [svgEl, ...Array.from(svgEl.querySelectorAll('*'))];

  for (const el of allEls) {
    const id = el.getAttribute('id');
    if (id && id.trim()) {
      const nextId = `${prefix}_${id.trim()}`;
      idMap.set(id.trim(), nextId);
      el.setAttribute('id', nextId);
    }
  }

  if (idMap.size === 0) return;

  const replaceUrlRefs = (str: string): string => {
    let out = str;
    for (const [oldId, newId] of idMap.entries()) {
      const escaped = oldId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      out = out.replace(new RegExp(`url\\(\\s*#${escaped}\\s*\\)`, 'g'), `url(#${newId})`);
      out = out.replace(new RegExp(`^#${escaped}$`, 'g'), `#${newId}`);
    }
    return out;
  };

  for (const el of allEls) {
    for (const attr of Array.from(el.attributes)) {
      if (attr.value.includes('#')) {
        const updated = replaceUrlRefs(attr.value);
        if (updated !== attr.value) {
          el.setAttribute(attr.name, updated);
        }
      }
    }
    if (el.tagName.toLowerCase() === 'style' && el.textContent) {
      el.textContent = replaceUrlRefs(el.textContent);
    }
  }
}

export function extractColorsFromSvgString(markup: string): string[] {
  const found = new Set<string>();
  const attrRegex = /(?:fill|stroke|stop-color|color)\s*[:=]\s*["']?([^"';\s>}]+|rgba?\([^)]+\))/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(markup)) !== null) {
    const hex = normalizeHexColor(match[1]);
    if (hex) found.add(hex);
  }
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  while ((match = hexRegex.exec(markup)) !== null) {
    const hex = normalizeHexColor(match[0]);
    if (hex) found.add(hex);
  }
  return Array.from(found);
}

export function parseAndSanitizeSvg(
  input: string,
  idPrefix = 'svg',
  overrideViewBox?: string
): ParsedSvgResult | ParsedSvgError {
  const wrapped = wrapBareSvgSnippet(input);
  if (!wrapped) {
    return { ok: false, error: 'Paste SVG markup or upload an .svg file.' };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(wrapped, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    return {
      ok: false,
      error: 'Invalid XML/SVG syntax. Check for unclosed tags or malformed attributes.',
    };
  }

  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    return { ok: false, error: 'Root element must be an <svg> element or valid SVG path markup.' };
  }

  // Strip unsafe tags
  const unsafeSelectors = 'script, iframe, object, embed, foreignObject';
  for (const bad of Array.from(root.querySelectorAll(unsafeSelectors))) {
    bad.remove();
  }

  // Strip event handlers & javascript: URLs
  for (const el of [root, ...Array.from(root.querySelectorAll('*'))]) {
    for (const attr of Array.from(el.attributes)) {
      const nameLower = attr.name.toLowerCase();
      const valLower = attr.value.trim().toLowerCase();
      if (nameLower.startsWith('on')) {
        el.removeAttribute(attr.name);
      } else if (
        (nameLower === 'href' || nameLower === 'xlink:href') &&
        (valLower.startsWith('javascript:') || valLower.startsWith('data:text/html'))
      ) {
        el.removeAttribute(attr.name);
      }
    }
  }

  // Resolve viewBox
  let viewBox = (overrideViewBox || root.getAttribute('viewBox') || '').trim();
  const rawW = parseNumericDim(root.getAttribute('width'));
  const rawH = parseNumericDim(root.getAttribute('height'));

  if (!viewBox) {
    if (rawW && rawH && rawW > 0 && rawH > 0) {
      viewBox = `0 0 ${rawW} ${rawH}`;
    } else {
      viewBox = '0 0 100 100';
    }
  }

  const vbParts = viewBox.split(/[\s,]+/).map(Number);
  let aspectRatio = 1;
  if (vbParts.length === 4 && vbParts[2] > 0 && vbParts[3] > 0) {
    aspectRatio = vbParts[2] / vbParts[3];
  } else {
    viewBox = '0 0 100 100';
  }

  root.setAttribute('viewBox', viewBox);
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  root.removeAttribute('width');
  root.removeAttribute('height');

  namespaceIds(root, idPrefix);

  const serializer = new XMLSerializer();
  const sanitizedSvg = serializer.serializeToString(root);
  const innerMarkup = Array.from(root.childNodes)
    .map((node) => serializer.serializeToString(node))
    .join('');

  const detectedColors = extractColorsFromSvgString(innerMarkup);

  return {
    ok: true,
    sanitizedSvg,
    innerMarkup,
    viewBox,
    detectedColors,
    aspectRatio,
  };
}

export function applySvgColorMap(
  markup: string,
  colorMap: Record<string, string>,
  tintColor?: string,
  useTint?: boolean
): string {
  if (useTint && tintColor) {
    // Replace all explicit non-none colors with tintColor while preserving none/transparent
    let tinted = markup.replace(
      /(fill|stroke|stop-color)\s*=\s*(["'])([^"']+)\2/gi,
      (full, prop, quote, val) => {
        const norm = normalizeHexColor(val);
        if (!norm) return full;
        return `${prop}=${quote}${tintColor}${quote}`;
      }
    );
    tinted = tinted.replace(
      /(fill|stroke|stop-color)\s*:\s*([^;}"']+)/gi,
      (full, prop, val) => {
        const norm = normalizeHexColor(val);
        if (!norm) return full;
        return `${prop}:${tintColor}`;
      }
    );
    return tinted;
  }

  const entries = Object.entries(colorMap).filter(
    ([src, dst]) => src && dst && src.toUpperCase() !== dst.toUpperCase()
  );
  if (entries.length === 0) return markup;

  const lookup = new Map<string, string>();
  for (const [src, dst] of entries) {
    lookup.set(src.toUpperCase(), dst);
  }

  let out = markup.replace(
    /(fill|stroke|stop-color)\s*=\s*(["'])([^"']+)\2/gi,
    (full, prop, quote, val) => {
      const norm = normalizeHexColor(val);
      if (norm && lookup.has(norm)) {
        return `${prop}=${quote}${lookup.get(norm)}${quote}`;
      }
      return full;
    }
  );

  out = out.replace(
    /(fill|stroke|stop-color)\s*:\s*([^;}"']+)/gi,
    (full, prop, val) => {
      const norm = normalizeHexColor(val);
      if (norm && lookup.has(norm)) {
        return `${prop}:${lookup.get(norm)}`;
      }
      return full;
    }
  );

  return out;
}

export function formatSvgCode(raw: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw.trim(), 'image/svg+xml');
    if (doc.querySelector('parsererror')) return raw;
    const serialized = new XMLSerializer().serializeToString(doc.documentElement);
    const lines: string[] = [];
    let indent = 0;
    const tokens = serialized.replace(/>\s*</g, '>\n<').split('\n');
    for (const token of tokens) {
      const t = token.trim();
      if (!t) continue;
      if (t.startsWith('</')) indent = Math.max(0, indent - 1);
      lines.push(`${'  '.repeat(indent)}${t}`);
      if (t.startsWith('<') && !t.startsWith('</') && !t.endsWith('/>') && !t.includes('</')) {
        indent += 1;
      }
    }
    return lines.join('\n');
  } catch {
    return raw;
  }
}
