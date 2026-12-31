import type { FlagDocument, SvgSourceMeta } from '../types/flag';
import { getChargeById } from '../data/charges';
import { applySvgColorMap, parseAndSanitizeSvg, parseSvgAsMask, svgToDataUri } from './svgProcessor';
import {
  buildAllClipRegionDefs,
  buildCutEffectFilterMarkup,
  buildDivisionSvg,
  buildPatternSvg,
  buildShapeSvg,
  buildShieldSvgContent,
  getCircleIconBounds,
  getEffectiveClipRegion,
  getFlagCutPath,
  getFlagDimensions,
  getLayerBox,
  getMaskContentTransform,
  getPositionedTransformString,
} from './flagGeometry';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildLayerInnerSvg(
  doc: FlagDocument,
  layerId: string,
  canvasW: number,
  canvasH: number,
  embedLargeAsDataUri = false
): string {
  const layer = doc.layers.find((l) => l.id === layerId);
  if (!layer) return '';

  if (layer.type === 'division') {
    return buildDivisionSvg(layer, canvasW, canvasH, doc.cut);
  }

  const { w, h } = getLayerBox(layer, canvasW, canvasH);
  const transform = getPositionedTransformString(layer, canvasW, canvasH);

  let content = '';
  if (layer.type === 'shape') {
    content = buildShapeSvg(layer, w, h);
  } else if (layer.type === 'charge') {
    const def = getChargeById(layer.chargeId);
    if (def) {
      const markup = def.markup
        .replaceAll('{FILL}', layer.fill)
        .replaceAll('{FILL2}', layer.secondaryFill || '#FFFFFF');
      const strokeWrap =
        layer.strokeWidth > 0
          ? `<g stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}" stroke-linejoin="round">${markup}</g>`
          : markup;
      content = `<svg x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">${strokeWrap}</svg>`;
    }
  } else if (layer.type === 'shield') {
    const inner = buildShieldSvgContent(layer, `exp_${layer.id}`);
    content = `<svg x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  } else if (layer.type === 'pattern') {
    content = buildPatternSvg(layer, w, h);
  } else if (layer.type === 'svg') {
    const parsed = parseAndSanitizeSvg(layer.rawSvg, `exp_${layer.id}`, layer.viewBox);
    if (parsed.ok) {
      const recolored = applySvgColorMap(
        parsed.innerMarkup,
        layer.colorMap,
        layer.tintColor,
        layer.useTint
      );
      const par = layer.preserveAspectRatio ? 'xMidYMid meet' : 'none';
      if (embedLargeAsDataUri && parsed.isLarge) {
        const standaloneLayerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeXml(parsed.viewBox)}">${recolored}</svg>`;
        const dataUri = svgToDataUri(standaloneLayerSvg);
        content = `<image href="${dataUri}" x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="${par}" />`;
      } else {
        content = `<svg x="0" y="0" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="${escapeXml(parsed.viewBox)}" preserveAspectRatio="${par}">${recolored}</svg>`;
      }
    }
  } else if (layer.type === 'text') {
    const strokeAttr =
      layer.strokeWidth > 0
        ? `stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}" paint-order="stroke"`
        : '';
    if (Math.abs(layer.arcRadius) > 5) {
      const r = Math.abs(layer.arcRadius) * 2.5;
      const sweep = layer.arcRadius > 0 ? 1 : 0;
      const arcId = `exp_arc_${layer.id}`;
      const yBase = layer.arcRadius > 0 ? h * 0.85 : h * 0.2;
      const d = `M 0 ${yBase.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${sweep} ${w.toFixed(2)} ${yBase.toFixed(2)}`;
      content = `<defs><path id="${arcId}" d="${d}" /></defs><text font-family="${escapeXml(layer.fontFamily)}, serif" font-size="${layer.fontSize}" font-weight="${layer.fontWeight}" letter-spacing="${layer.letterSpacing}" fill="${layer.fill}" ${strokeAttr}><textPath href="#${arcId}" startOffset="50%" text-anchor="middle">${escapeXml(layer.text)}</textPath></text>`;
    } else {
      content = `<text x="${(w / 2).toFixed(2)}" y="${(h / 2).toFixed(2)}" dominant-baseline="central" text-anchor="middle" font-family="${escapeXml(layer.fontFamily)}, serif" font-size="${layer.fontSize}" font-weight="${layer.fontWeight}" letter-spacing="${layer.letterSpacing}" fill="${layer.fill}" ${strokeAttr}>${escapeXml(layer.text)}</text>`;
    }
  }

  return `<g transform="${transform}">${content}</g>`;
}

export function buildStandaloneSvg(
  doc: FlagDocument,
  opts?: { width?: number; pretty?: boolean; embedLargeAsDataUri?: boolean; tightCircleCrop?: boolean }
): string {
  const { width: canvasW, height: canvasH } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const useTightCircle = doc.cut === 'circle' && Boolean(opts?.tightCircleCrop);
  const circleBounds = useTightCircle ? getCircleIconBounds(canvasW, canvasH) : null;
  const outWidth = opts?.width ?? (circleBounds ? Math.round(circleBounds.size) : canvasW);
  const outHeight = circleBounds ? outWidth : Math.round((outWidth / canvasW) * canvasH);
  const viewBoxStr = circleBounds
    ? `${circleBounds.minX.toFixed(2)} ${circleBounds.minY.toFixed(2)} ${circleBounds.size.toFixed(2)} ${circleBounds.size.toFixed(2)}`
    : `0 0 ${canvasW} ${canvasH}`;

  const cutPath = getFlagCutPath(doc.cut, canvasW, canvasH);
  const cantonDiv = doc.layers.find((l) => l.type === 'division' && l.kind === 'canton');
  const cantonW =
    cantonDiv && cantonDiv.type === 'division' ? canvasW * cantonDiv.cantonWidth : canvasW * 0.44;
  const cantonH =
    cantonDiv && cantonDiv.type === 'division' ? canvasH * cantonDiv.cantonHeight : canvasH * 0.52;

  const layersMarkup = doc.layers
    .filter((l) => l.visible)
    .map((layer) => {
      const inner = buildLayerInnerSvg(doc, layer.id, canvasW, canvasH, opts?.embedLargeAsDataUri);
      const attrs: string[] = [];
      if (layer.opacity < 1) attrs.push(`opacity="${layer.opacity.toFixed(2)}"`);
      if (layer.blendMode !== 'normal') attrs.push(`style="mix-blend-mode:${layer.blendMode}"`);
      const region = getEffectiveClipRegion(layer);
      if (region !== 'none') attrs.push(`clip-path="url(#flag-clip-${region})"`);
      return `<g ${attrs.join(' ')}>${inner}</g>`;
    })
    .join('\n  ');

  const activeCustomMask = doc.cut === 'custom-svg' && doc.customMask ? doc.customMask : null;
  const parsedMask = activeCustomMask
    ? parseSvgAsMask(activeCustomMask.rawSvg, 'exp_mask', activeCustomMask.viewBox)
    : null;
  const validMask = parsedMask && parsedMask.ok ? parsedMask : null;
  const maskPar =
    activeCustomMask?.fit === 'none'
      ? 'none'
      : activeCustomMask?.fit === 'slice'
        ? 'xMidYMid slice'
        : 'xMidYMid meet';
  const maskDef = validMask
    ? opts?.embedLargeAsDataUri && validMask.isLarge
      ? `    <mask id="flag-cut-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${canvasW}" height="${canvasH}" style="mask-type:luminance"><image href="${svgToDataUri(validMask.maskSvg)}" x="0" y="0" width="${canvasW}" height="${canvasH}" preserveAspectRatio="${maskPar}" /></mask>`
      : `    <mask id="flag-cut-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${canvasW}" height="${canvasH}" style="mask-type:luminance"><svg x="0" y="0" width="${canvasW}" height="${canvasH}" viewBox="${escapeXml(validMask.viewBox)}" preserveAspectRatio="${maskPar}">${validMask.innerMarkup}</svg></mask>`
    : '';

  const clipRegionDefs = buildAllClipRegionDefs('flag', canvasW, canvasH, cantonW, cantonH);
  const filterDef = buildCutEffectFilterMarkup(
    'flag-cut-fx',
    doc.cutOutlineColor,
    doc.cutOutlineWidth ?? 0,
    Boolean(doc.cutShadow)
  );
  const maskContentTransform = getMaskContentTransform(activeCustomMask, canvasW, canvasH);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${outWidth}" height="${outHeight}" viewBox="${viewBoxStr}">`,
    `  <defs>`,
    `    <clipPath id="flag-cut-clip"><path d="${cutPath}" /></clipPath>`,
    ...(maskDef ? [maskDef] : []),
    `    ${clipRegionDefs}`,
    ...(filterDef ? [`    ${filterDef}`] : []),
    `  </defs>`,
    `  <g${filterDef ? ' filter="url(#flag-cut-fx)"' : ''}>`,
    `  <g ${validMask ? 'mask="url(#flag-cut-mask)"' : 'clip-path="url(#flag-cut-clip)"'}>`,
    `    <g${maskContentTransform ? ` transform="${maskContentTransform}"` : ''}>`,
    ...(doc.backgroundColor !== 'transparent'
      ? [`    <rect x="0" y="0" width="${canvasW}" height="${canvasH}" fill="${doc.backgroundColor}" />`]
      : []),
    `    ${layersMarkup}`,
    `    </g>`,
    `  </g>`,
    `  </g>`,
    `</svg>`,
  ].join('\n');

  return svg;
}

export async function renderFlagToCanvas(
  doc: FlagDocument,
  targetWidth: number,
  addClothTexture = false,
  tightCircleCrop = false
): Promise<HTMLCanvasElement> {
  const { width: canvasW, height: canvasH } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const useTightCircle = doc.cut === 'circle' && tightCircleCrop;
  const targetHeight = useTightCircle
    ? targetWidth
    : Math.max(1, Math.round((targetWidth / canvasW) * canvasH));
  const svgString = buildStandaloneSvg(doc, {
    width: targetWidth,
    embedLargeAsDataUri: true,
    tightCircleCrop: useTightCircle,
  });
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG flag.'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    if (addClothTexture) {
      ctx.save();
      ctx.globalAlpha = 0.045;
      for (let y = 0; y < targetHeight; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? '#FFFFFF' : '#000000';
        ctx.fillRect(0, y, targetWidth, 1);
      }
      for (let x = 0; x < targetWidth; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? '#FFFFFF' : '#000000';
        ctx.fillRect(x, 0, 1, targetHeight);
      }
      ctx.restore();
    }

    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportFlagRaster(
  doc: FlagDocument,
  format: 'png' | 'webp',
  targetWidth: number,
  addClothTexture = false,
  tightCircleCrop = false
): Promise<void> {
  const canvas = await renderFlagToCanvas(doc, targetWidth, addClothTexture, tightCircleCrop);
  const mime = format === 'webp' ? 'image/webp' : 'image/png';
  const dataUrl = canvas.toDataURL(mime, 0.96);
  const slug = doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'flag';
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `${slug}.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function copyFlagPngToClipboard(
  doc: FlagDocument,
  targetWidth: number,
  addClothTexture = false,
  tightCircleCrop = false
): Promise<void> {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
    throw new Error('Image clipboard copy is not supported in this browser. Try downloading instead.');
  }

  const blobPromise = (async () => {
    const canvas = await renderFlagToCanvas(doc, targetWidth, addClothTexture, tightCircleCrop);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) throw new Error('Failed to encode PNG image.');
    return blob;
  })();

  try {
    // Pass Promise<Blob> directly to preserve user-gesture activation in Safari/Chrome
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
  } catch {
    // Fallback for browsers that require a resolved Blob in ClipboardItem
    const blob = await blobPromise;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getWikimediaAttributions(doc: FlagDocument): SvgSourceMeta[] {
  const seen = new Set<string>();
  const list: SvgSourceMeta[] = [];
  if (doc.customMask?.source?.provider === 'wikimedia') {
    const key = doc.customMask.source.pageUrl || doc.customMask.source.title || 'custom-mask';
    seen.add(key);
    list.push(doc.customMask.source);
  }
  for (const layer of doc.layers) {
    if (layer.type === 'svg' && layer.source?.provider === 'wikimedia') {
      const key = layer.source.pageUrl || layer.source.title || layer.id;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(layer.source);
      }
    }
  }
  return list;
}
