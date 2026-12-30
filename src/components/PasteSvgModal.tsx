import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Code2, Map as MapIcon, Sparkles, Upload, Wand2, X } from 'lucide-react';
import type { CustomFlagMask, SvgLayer, SvgSourceMeta } from '../types/flag';
import {
  applySvgColorMap,
  formatSvgCode,
  parseAndSanitizeSvg,
  parseSvgAsMask,
} from '../utils/svgProcessor';

interface PasteSvgModalProps {
  mode?: 'layer' | 'mask';
  editingLayer?: SvgLayer | null;
  initialMask?: CustomFlagMask | null;
  onClose: () => void;
  onAddSvgLayer: (
    rawSvg: string,
    name: string,
    source?: SvgSourceMeta,
    overrideViewBox?: string
  ) => { ok: boolean; error?: string };
  onImportAsProject: (
    rawSvg: string,
    name: string,
    overrideViewBox?: string
  ) => { ok: boolean; error?: string };
  onUseAsMask: (
    rawSvg: string,
    name: string,
    source?: SvgSourceMeta,
    overrideViewBox?: string
  ) => { ok: boolean; error?: string };
  onUpdateExistingLayer: (id: string, patch: Partial<SvgLayer>) => void;
}

const SAMPLE_EMBLEM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="54" fill="#003087" stroke="#FACC15" stroke-width="5"/>
  <polygon points="60,16 70,46 102,46 76,64 86,96 60,76 34,96 44,64 18,46 50,46" fill="#FACC15"/>
  <circle cx="60" cy="60" r="14" fill="#C8102E"/>
</svg>`;

const SAMPLE_MAP_SILHOUETTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180">
  <g fill="#000000">
    <path d="M 68 18 L 106 10 L 146 28 L 154 64 L 182 78 L 172 118 L 136 144 L 142 168 L 108 158 L 80 170 L 58 140 L 24 126 L 34 86 L 16 60 L 52 44 Z"/>
    <path d="M 164 142 L 182 148 L 178 168 L 158 162 Z"/>
  </g>
</svg>`;

const LARGE_EDITOR_THRESHOLD = 200_000;
const DEBOUNCE_PARSE_THRESHOLD = 25_000;

export function PasteSvgModal({
  mode = 'layer',
  editingLayer,
  initialMask,
  onClose,
  onAddSvgLayer,
  onImportAsProject,
  onUseAsMask,
  onUpdateExistingLayer,
}: PasteSvgModalProps) {
  const isMaskMode = mode === 'mask' && !editingLayer;
  const initialRaw = editingLayer?.rawSvg ?? (isMaskMode ? initialMask?.rawSvg ?? SAMPLE_MAP_SILHOUETTE : SAMPLE_EMBLEM);
  const [code, setCode] = useState(initialRaw);
  const [debouncedCode, setDebouncedCode] = useState(initialRaw);
  const [showLargeSource, setShowLargeSource] = useState(initialRaw.length <= LARGE_EDITOR_THRESHOLD);
  const [name, setName] = useState(
    editingLayer?.name ?? (isMaskMode ? initialMask?.name ?? 'Custom Map Mask' : 'Pasted SVG Emblem')
  );
  const [viewBoxOverride, setViewBoxOverride] = useState(
    editingLayer?.viewBox ?? (isMaskMode ? initialMask?.viewBox ?? '' : '')
  );
  const [colorMap, setColorMap] = useState<Record<string, string>>(editingLayer?.colorMap ?? {});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (code.length <= DEBOUNCE_PARSE_THRESHOLD) {
      setDebouncedCode(code);
      return;
    }
    const timer = setTimeout(() => setDebouncedCode(code), 200);
    return () => clearTimeout(timer);
  }, [code]);

  const parsed = useMemo(
    () => parseAndSanitizeSvg(debouncedCode, 'modal_prev', viewBoxOverride.trim() || undefined),
    [debouncedCode, viewBoxOverride]
  );

  const previewSvgString = useMemo(() => {
    if (!parsed.ok) return '';
    if (isMaskMode) {
      const maskRes = parseSvgAsMask(debouncedCode, 'modal_mask_prev', viewBoxOverride.trim() || undefined);
      return maskRes.ok ? maskRes.maskSvg : '';
    }
    const inner = applySvgColorMap(parsed.innerMarkup, colorMap);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${parsed.viewBox}">${inner}</svg>`;
  }, [parsed, colorMap, isMaskMode, debouncedCode, viewBoxOverride]);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!previewSvgString) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(
      new Blob([previewSvgString], { type: 'image/svg+xml;charset=utf-8' })
    );
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [previewSvgString]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCode(text);
    setDebouncedCode(text);
    setShowLargeSource(text.length <= LARGE_EDITOR_THRESHOLD);
    setName(file.name.replace(/\.svg$/i, ''));
    setViewBoxOverride('');
    setColorMap({});
    e.target.value = '';
  };

  const handleConfirmAdd = () => {
    const immediate = parseAndSanitizeSvg(code, 'modal_commit', viewBoxOverride.trim() || undefined);
    if (!immediate.ok) {
      setErrorMsg(immediate.error);
      return;
    }

    if (editingLayer) {
      const mergedMap: Record<string, string> = {};
      for (const c of immediate.detectedColors) {
        mergedMap[c] = colorMap[c] || c;
      }
      onUpdateExistingLayer(editingLayer.id, {
        name: name.trim() || editingLayer.name,
        rawSvg: immediate.sanitizedSvg,
        viewBox: immediate.viewBox,
        colorMap: mergedMap,
      });
      onClose();
      return;
    }

    const res = onAddSvgLayer(
      code,
      name.trim() || 'Pasted SVG',
      { provider: 'paste', title: name.trim() || 'Pasted SVG' },
      viewBoxOverride.trim() || undefined
    );
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid SVG');
    } else {
      onClose();
    }
  };

  const handleConfirmMask = () => {
    const res = onUseAsMask(
      code,
      name.trim() || 'Custom SVG Mask',
      isMaskMode && initialMask?.source && code === initialMask.rawSvg
        ? initialMask.source
        : { provider: 'paste', title: name.trim() || 'Custom SVG Mask' },
      viewBoxOverride.trim() || undefined
    );
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid SVG');
    } else {
      onClose();
    }
  };

  const handleReplaceProject = () => {
    const immediate = parseAndSanitizeSvg(code, 'modal_proj', viewBoxOverride.trim() || undefined);
    if (!immediate.ok) {
      setErrorMsg(immediate.error);
      return;
    }
    const res = onImportAsProject(
      code,
      name.trim() || 'Imported SVG Flag',
      viewBoxOverride.trim() || undefined
    );
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid SVG');
    } else {
      onClose();
    }
  };

  const isLargeRaw = code.length > LARGE_EDITOR_THRESHOLD;
  const formatDisabled = code.length > 150_000;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-[#151821] border border-[#2A303E] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2A303E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isMaskMode ? (
              <MapIcon className="w-4 h-4 text-[#38BDF8]" />
            ) : (
              <Code2 className="w-4 h-4 text-[#E5A93C]" />
            )}
            <h2 className="text-sm font-semibold text-slate-100">
              {editingLayer
                ? 'Edit SVG Layer Source'
                : isMaskMode
                  ? 'Paste SVG Shape / Flag Map Mask'
                  : 'Paste SVG Code or Import .svg'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#1C202B] text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Split Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 min-h-0 overflow-hidden">
          {/* Left Editor */}
          <div className="p-4 border-b md:border-b-0 md:border-r border-[#2A303E] flex flex-col gap-2.5 min-h-[320px]">
            <div className="flex items-center gap-1.5 flex-wrap">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isMaskMode ? 'Mask name' : 'Layer name'}
                className="flex-1 min-w-[120px] bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded px-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
              <button
                type="button"
                disabled={formatDisabled}
                title={formatDisabled ? 'Formatting disabled for SVGs > 150 KB' : 'Pretty-format SVG'}
                onClick={() => setCode(formatSvgCode(code))}
                className="px-2 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1 disabled:opacity-40"
              >
                <Wand2 className="w-3 h-3 text-[#38BDF8]" />
                <span>Format</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const sample = isMaskMode ? SAMPLE_MAP_SILHOUETTE : SAMPLE_EMBLEM;
                  setCode(sample);
                  setDebouncedCode(sample);
                  setShowLargeSource(true);
                  setColorMap({});
                }}
                className="px-2 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-[#E5A93C]" />
                <span>{isMaskMode ? 'Map Sample' : 'Sample'}</span>
              </button>
              {!isMaskMode && (
                <button
                  type="button"
                  title="Load a sample country map silhouette"
                  onClick={() => {
                    setCode(SAMPLE_MAP_SILHOUETTE);
                    setDebouncedCode(SAMPLE_MAP_SILHOUETTE);
                    setName('Sample Map Silhouette');
                    setShowLargeSource(true);
                    setColorMap({});
                  }}
                  className="px-2 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
                >
                  <MapIcon className="w-3 h-3 text-[#38BDF8]" />
                  <span>Map</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-2 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>.svg</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".svg,image/svg+xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {isLargeRaw && !showLargeSource ? (
              <div className="flex-1 w-full bg-[#0D0F14] border border-[#2A303E] rounded-lg p-5 flex flex-col items-center justify-center text-center gap-3">
                <div className="text-xs font-semibold text-slate-200">
                  Large SVG Source ({Math.round(code.length / 1024)} KB)
                </div>
                <div className="text-[11px] text-slate-400 max-w-xs leading-relaxed">
                  Raw XML editing is collapsed by default to keep your browser snappy. You can still
                  apply this SVG directly or replace the file below.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLargeSource(true)}
                    className="px-3 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs text-slate-200"
                  >
                    Load Raw Source
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="px-3 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#38BDF8]/40 text-xs text-[#38BDF8]"
                  >
                    Replace .svg File
                  </button>
                </div>
              </div>
            ) : (
              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="Paste <svg>...</svg> or bare <path d='...' /> markup here..."
                spellCheck={false}
                className="flex-1 w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#38BDF8] rounded-lg p-3 text-xs font-mono-code text-slate-200 outline-none resize-none leading-relaxed"
              />
            )}

            <div className="flex items-center justify-between text-[11px]">
              {parsed.ok ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Valid sanitized SVG · viewBox &quot;{parsed.viewBox}&quot; ({parsed.elementCount} nodes)
                </span>
              ) : (
                <span className="text-red-400">{errorMsg || parsed.error}</span>
              )}
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="p-4 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                {isMaskMode ? 'Mask Silhouette Preview (White = Keep)' : 'Sanitized Live Preview'}
              </span>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>viewBox</span>
                <input
                  value={viewBoxOverride}
                  onChange={(e) => setViewBoxOverride(e.target.value)}
                  placeholder={parsed.ok ? parsed.viewBox : '0 0 100 100'}
                  className="w-28 bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-0.5 font-mono-code text-[11px] text-slate-200 outline-none"
                />
              </label>
            </div>

            <div className="aspect-[4/3] w-full rounded-lg studio-checkerboard border border-[#2A303E] flex items-center justify-center p-6 overflow-hidden">
              {parsed.ok && previewUrl ? (
                <img
                  src={previewUrl}
                  alt={name || 'Sanitized SVG Preview'}
                  className="max-w-full max-h-full object-contain drop-shadow-xl"
                />
              ) : (
                <div className="text-xs text-slate-500 text-center max-w-xs">
                  Fix SVG syntax on the left to preview your vector artwork.
                </div>
              )}
            </div>

            {isMaskMode ? (
              <div className="text-[11px] text-slate-400 leading-relaxed bg-[#1C202B] border border-[#2A303E] rounded-lg p-2.5">
                Any non-transparent shape in this SVG (even black or multicolored maps) is converted
                to an opaque mask silhouette that crops your entire flag.
              </div>
            ) : (
              parsed.ok && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Detected Colors ({parsed.detectedColors.length}) — Editable after import
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.detectedColors.slice(0, 14).map((hex) => (
                      <div
                        key={hex}
                        className="flex items-center gap-1.5 bg-[#1C202B] border border-[#2A303E] rounded px-1.5 py-0.5 text-[10px] font-mono-code text-slate-300"
                      >
                        <span
                          className="w-3 h-3 rounded-sm border border-white/20"
                          style={{ backgroundColor: colorMap[hex] || hex }}
                        />
                        <span>{hex}</span>
                      </div>
                    ))}
                    {parsed.detectedColors.length === 0 && (
                      <span className="text-[11px] text-slate-500">
                        No explicit colors found (you can apply a monochrome tint in the inspector).
                      </span>
                    )}
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#2A303E] bg-[#10131A] flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400">
            Scripts &amp; unsafe attributes are stripped automatically; IDs are isolated per layer.
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] text-xs text-slate-200"
            >
              Cancel
            </button>
            {!editingLayer && !isMaskMode && (
              <>
                <button
                  type="button"
                  disabled={!parsed.ok}
                  onClick={handleReplaceProject}
                  className="px-3 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-slate-200 text-xs font-medium disabled:opacity-40"
                >
                  Import as Full Flag
                </button>
                <button
                  type="button"
                  disabled={!parsed.ok}
                  onClick={handleConfirmMask}
                  className="px-3 py-1.5 rounded-md bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/60 text-[#38BDF8] text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Use as Flag Mask</span>
                </button>
              </>
            )}
            {isMaskMode ? (
              <button
                type="button"
                disabled={!parsed.ok}
                onClick={handleConfirmMask}
                className="px-4 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Use as Flag Mask</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!parsed.ok}
                onClick={handleConfirmAdd}
                className="px-4 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold disabled:opacity-40"
              >
                {editingLayer ? 'Apply SVG Changes' : 'Add as SVG Layer'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
