export interface ParsedSvgResult {
  ok: true;
  sanitizedSvg: string;
  innerMarkup: string;
  viewBox: string;
  detectedColors: string[];
  aspectRatio: number;
  elementCount: number;
  isLarge: boolean;
}

export interface ParsedSvgError {
  ok: false;
  error: string;
}

const MAX_SVG_CHARS = 8_000_000;
const LARGE_SVG_CHAR_THRESHOLD = 60_000;
const LARGE_SVG_NODE_THRESHOLD = 350;
const MAX_DETECTED_COLORS = 40;
const PARSE_CACHE_LIMIT = 40;

const parseCache = new Map<string, ParsedSvgResult | ParsedSvgError>();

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

function cleanEditorNamespaces(raw: string): string {
  let s = raw
    .replace(/<sodipodi:[^>]*\/>/gi, '')
    .replace(/<sodipodi:([a-zA-Z0-9_-]+)\b[^>]*>[\s\S]*?<\/sodipodi:\1>/gi, '')
    .replace(/<inkscape:[^>]*\/>/gi, '')
    .replace(/<inkscape:([a-zA-Z0-9_-]+)\b[^>]*>[\s\S]*?<\/inkscape:\1>/gi, '')
    .replace(/<metadata\b[^>]*>[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s+(?:sodipodi|inkscape|rdf|dc|cc|osb):[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');

  s = s.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
    let nextAttrs = attrs;
    if (!/\bxmlns\s*=/i.test(nextAttrs)) {
      nextAttrs = ` xmlns="http://www.w3.org/2000/svg"${nextAttrs}`;
    }
    if (/xlink:/i.test(s) && !/\bxmlns:xlink\s*=/i.test(nextAttrs)) {
      nextAttrs = ` xmlns:xlink="http://www.w3.org/1999/xlink"${nextAttrs}`;
    }
    return `<svg${nextAttrs}>`;
  });
  return s;
}

function wrapBareSvgSnippet(input: string): string {
  const trimmed = cleanEditorNamespaces(input.trim());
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

const URL_HASH_REF_RE = /url\(\s*(['"]?)#([^)'"\s]+)\1\s*\)/g;

/**
 * Single-pass O(N) ID namespacing using a constant-time Map lookup instead of
 * O(N * M) dynamic RegExp compilation per ID.
 */
function namespaceIds(allEls: Element[], prefix: string): void {
  const idMap = new Map<string, string>();

  for (const el of allEls) {
    const id = el.getAttribute('id');
    if (id) {
      const trimmed = id.trim();
      if (trimmed) {
        const nextId = `${prefix}_${trimmed}`;
        idMap.set(trimmed, nextId);
        el.setAttribute('id', nextId);
      }
    }
  }

  if (idMap.size === 0) return;

  const replaceRefs = (str: string): string => {
    if (str[0] === '#') {
      const mapped = idMap.get(str.slice(1));
      if (mapped) return `#${mapped}`;
    }
    if (!str.includes('url(')) return str;
    return str.replace(URL_HASH_REF_RE, (full, quote, refId) => {
      const mapped = idMap.get(refId);
      return mapped ? `url(${quote}#${mapped}${quote})` : full;
    });
  };

  for (const el of allEls) {
    const attrs = el.attributes;
    for (let i = 0; i < attrs.length; i++) {
      const attr = attrs[i];
      const val = attr.value;
      if (!val || !val.includes('#')) continue;
      if (attr.name === 'href' || attr.name === 'xlink:href') {
        const trimmed = val.trim();
        if (trimmed.startsWith('#')) {
          const mapped = idMap.get(trimmed.slice(1));
          if (mapped) el.setAttribute(attr.name, `#${mapped}`);
          continue;
        }
      }
      const updated = replaceRefs(val);
      if (updated !== val) {
        el.setAttribute(attr.name, updated);
      }
    }
    if (el.tagName.toLowerCase() === 'style' && el.textContent && el.textContent.includes('#')) {
      const updatedCss = el.textContent.replace(URL_HASH_REF_RE, (full, quote, refId) => {
        const mapped = idMap.get(refId);
        return mapped ? `url(${quote}#${mapped}${quote})` : full;
      });
      if (updatedCss !== el.textContent) {
        el.textContent = updatedCss;
      }
    }
  }
}

export function extractColorsFromSvgString(markup: string): string[] {
  const found = new Set<string>();
  const attrRegex = /(?:fill|stroke|stop-color|color)\s*[:=]\s*["']?([^"';\s>}]+|rgba?\([^)]+\))/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(markup)) !== null) {
    const hex = normalizeHexColor(match[1]);
    if (hex) {
      found.add(hex);
      if (found.size >= MAX_DETECTED_COLORS) return Array.from(found);
    }
  }
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  while ((match = hexRegex.exec(markup)) !== null) {
    const hex = normalizeHexColor(match[0]);
    if (hex) {
      found.add(hex);
      if (found.size >= MAX_DETECTED_COLORS) return Array.from(found);
    }
  }
  return Array.from(found);
}

function setParseCache(key: string, value: ParsedSvgResult | ParsedSvgError): void {
  if (parseCache.size >= PARSE_CACHE_LIMIT) {
    const oldestKey = parseCache.keys().next().value;
    if (oldestKey !== undefined) parseCache.delete(oldestKey);
  }
  parseCache.set(key, value);
}

export function parseAndSanitizeSvg(
  input: string,
  idPrefix = 'svg',
  overrideViewBox?: string
): ParsedSvgResult | ParsedSvgError {
  if (input.length > MAX_SVG_CHARS) {
    return {
      ok: false,
      error: `SVG exceeds maximum supported size (${(MAX_SVG_CHARS / 1_000_000).toFixed(0)} MB).`,
    };
  }

  const cacheKey = `${idPrefix}\0${overrideViewBox || ''}\0${input}`;
  const cached = parseCache.get(cacheKey);
  if (cached) {
    parseCache.delete(cacheKey);
    parseCache.set(cacheKey, cached);
    return cached;
  }

  const wrapped = wrapBareSvgSnippet(input);
  if (!wrapped) {
    return { ok: false, error: 'Paste SVG markup or upload an .svg file.' };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(wrapped, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  let root: Element | null = parserError ? null : doc.documentElement;

  // Fallback to forgiving HTML5 SVG parsing if strict XML rejects minor editor quirks
  if (!root || root.tagName.toLowerCase() !== 'svg') {
    const htmlDoc = parser.parseFromString(wrapped, 'text/html');
    const htmlSvg = htmlDoc.querySelector('svg');
    if (htmlSvg) {
      root = htmlSvg;
    } else {
      const errRes: ParsedSvgError = {
        ok: false,
        error: parserError
          ? 'Invalid XML/SVG syntax. Check for unclosed tags or malformed attributes.'
          : 'Root element must be an <svg> element or valid SVG path markup.',
      };
      setParseCache(cacheKey, errRes);
      return errRes;
    }
  }

  // Strip unsafe tags and bulky RDF/Inkscape metadata blocks
  const stripSelectors = 'script, iframe, object, embed, foreignObject, metadata';
  for (const bad of Array.from(root.querySelectorAll(stripSelectors))) {
    bad.remove();
  }

  const allEls = [root, ...Array.from(root.querySelectorAll('*'))];

  // Strip event handlers & javascript: URLs
  for (const el of allEls) {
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

  namespaceIds(allEls, idPrefix);

  const serializer = new XMLSerializer();
  const sanitizedSvg = serializer.serializeToString(root);
  const innerMarkup = Array.from(root.childNodes)
    .map((node) => serializer.serializeToString(node))
    .join('');

  const detectedColors = extractColorsFromSvgString(innerMarkup);
  const elementCount = allEls.length;
  const isLarge =
    sanitizedSvg.length > LARGE_SVG_CHAR_THRESHOLD || elementCount > LARGE_SVG_NODE_THRESHOLD;

  const okRes: ParsedSvgResult = {
    ok: true,
    sanitizedSvg,
    innerMarkup,
    viewBox,
    detectedColors,
    aspectRatio,
    elementCount,
    isLarge,
  };
  setParseCache(cacheKey, okRes);
  return okRes;
}

export function applySvgColorMap(
  markup: string,
  colorMap: Record<string, string>,
  tintColor?: string,
  useTint?: boolean
): string {
  if (useTint && tintColor) {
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

export interface ParsedSvgMaskResult {
  ok: true;
  maskSvg: string;
  innerMarkup: string;
  viewBox: string;
  aspectRatio: number;
  elementCount: number;
  isLarge: boolean;
}

const MASK_CACHE_LIMIT = 20;
const maskCache = new Map<string, ParsedSvgMaskResult | ParsedSvgError>();

function setMaskCache(key: string, value: ParsedSvgMaskResult | ParsedSvgError): void {
  if (maskCache.size >= MASK_CACHE_LIMIT) {
    const oldestKey = maskCache.keys().next().value;
    if (oldestKey !== undefined) maskCache.delete(oldestKey);
  }
  maskCache.set(key, value);
}

/**
 * Parses and converts any SVG into a pure-white (#FFFFFF) luminance mask silhouette
 * suitable for `<mask>` clipping (preserving `none`, `transparent`, `opacity="0"`,
 * `display="none"`, and `<g transform>` structure).
 */
export function parseSvgAsMask(
  input: string,
  idPrefix = 'mask',
  overrideViewBox?: string
): ParsedSvgMaskResult | ParsedSvgError {
  const cacheKey = `${idPrefix}\0${overrideViewBox || ''}\0${input}`;
  const cached = maskCache.get(cacheKey);
  if (cached) {
    maskCache.delete(cacheKey);
    maskCache.set(cacheKey, cached);
    return cached;
  }

  const parsed = parseAndSanitizeSvg(input, idPrefix, overrideViewBox);
  if (!parsed.ok) {
    setMaskCache(cacheKey, parsed);
    return parsed;
  }

  const toWhite = (val: string): string | null => {
    const trimmed = val.trim().toLowerCase();
    if (!trimmed || trimmed === 'none' || trimmed === 'transparent') return null;
    return '#FFFFFF';
  };

  let whiteInner = parsed.innerMarkup.replace(
    /(fill|stroke|stop-color)\s*=\s*(["'])([^"']+)\2/gi,
    (full, prop, quote, val) => {
      const next = toWhite(val);
      return next ? `${prop}=${quote}${next}${quote}` : full;
    }
  );
  whiteInner = whiteInner.replace(
    /(fill|stroke|stop-color)\s*:\s*([^;}"']+)/gi,
    (full, prop, val) => {
      const next = toWhite(val);
      return next ? `${prop}:${next}` : full;
    }
  );

  // Set fill="#FFFFFF" on the root <svg> so elements without an explicit fill
  // (which default to black in SVG) render opaque white inside the luminance mask.
  const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${parsed.viewBox}" fill="#FFFFFF">${whiteInner}</svg>`;
  const result: ParsedSvgMaskResult = {
    ok: true,
    maskSvg,
    innerMarkup: `<g fill="#FFFFFF">${whiteInner}</g>`,
    viewBox: parsed.viewBox,
    aspectRatio: parsed.aspectRatio,
    elementCount: parsed.elementCount,
    isLarge: parsed.isLarge,
  };
  setMaskCache(cacheKey, result);
  return result;
}

export function svgToDataUri(svgString: string): string {
  const bytes = new TextEncoder().encode(svgString);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

export function formatSvgCode(raw: string): string {
  if (raw.length > 150_000) return raw;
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
