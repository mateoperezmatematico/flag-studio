import { useMemo, useRef, useState } from 'react';
import { Check, Code2, Sparkles, Upload, Wand2, X } from 'lucide-react';
import type { SvgLayer, SvgSourceMeta } from '../types/flag';
import { applySvgColorMap, formatSvgCode, parseAndSanitizeSvg } from '../utils/svgProcessor';

interface PasteSvgModalProps {
  editingLayer?: SvgLayer | null;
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
  onUpdateExistingLayer: (id: string, patch: Partial<SvgLayer>) => void;
}

const SAMPLE_EMBLEM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="54" fill="#003087" stroke="#FACC15" stroke-width="5"/>
  <polygon points="60,16 70,46 102,46 76,64 86,96 60,76 34,96 44,64 18,46 50,46" fill="#FACC15"/>
  <circle cx="60" cy="60" r="14" fill="#C8102E"/>
</svg>`;

export function PasteSvgModal({
  editingLayer,
  onClose,
  onAddSvgLayer,
  onImportAsProject,
  onUpdateExistingLayer,
}: PasteSvgModalProps) {
  const [code, setCode] = useState(editingLayer?.rawSvg ?? SAMPLE_EMBLEM);
  const [name, setName] = useState(editingLayer?.name ?? 'Pasted SVG Emblem');
  const [viewBoxOverride, setViewBoxOverride] = useState(editingLayer?.viewBox ?? '');
  const [colorMap, setColorMap] = useState<Record<string, string>>(editingLayer?.colorMap ?? {});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(
    () => parseAndSanitizeSvg(code, 'modal_prev', viewBoxOverride.trim() || undefined),
    [code, viewBoxOverride]
  );

  const previewMarkup = useMemo(() => {
    if (!parsed.ok) return '';
    return applySvgColorMap(parsed.innerMarkup, colorMap);
  }, [parsed, colorMap]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCode(text);
    setName(file.name.replace(/\.svg$/i, ''));
    setViewBoxOverride('');
    setColorMap({});
    e.target.value = '';
  };

  const handleConfirmAdd = () => {
    if (!parsed.ok) {
      setErrorMsg(parsed.error);
      return;
    }

    if (editingLayer) {
      const mergedMap: Record<string, string> = {};
      for (const c of parsed.detectedColors) {
        mergedMap[c] = colorMap[c] || c;
      }
      onUpdateExistingLayer(editingLayer.id, {
        name: name.trim() || editingLayer.name,
        rawSvg: parsed.sanitizedSvg,
        viewBox: parsed.viewBox,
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

  const handleReplaceProject = () => {
    if (!parsed.ok) {
      setErrorMsg(parsed.error);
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

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-[#151821] border border-[#2A303E] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2A303E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#E5A93C]" />
            <h2 className="text-sm font-semibold text-slate-100">
              {editingLayer ? 'Edit SVG Layer Source' : 'Paste SVG Code or Import .svg'}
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
            <div className="flex items-center gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Layer name"
                className="flex-1 bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded px-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
              <button
                type="button"
                onClick={() => setCode(formatSvgCode(code))}
                className="px-2.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3 text-[#38BDF8]" />
                <span>Format</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode(SAMPLE_EMBLEM);
                  setColorMap({});
                }}
                className="px-2.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-[#E5A93C]" />
                <span>Sample</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-2.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center gap-1"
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

            <div className="flex items-center justify-between text-[11px]">
              {parsed.ok ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Valid sanitized SVG · viewBox &quot;{parsed.viewBox}&quot;
                </span>
              ) : (
                <span className="text-red-400">{errorMsg || parsed.error}</span>
              )}
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="p-4 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Sanitized Live Preview</span>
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

            <div className="aspect-[4/3] w-full rounded-lg studio-checkerboard border border-[#2A303E] flex items-center justify-center p-6">
              {parsed.ok ? (
                <svg
                  viewBox={parsed.viewBox}
                  className="max-w-full max-h-full drop-shadow-xl"
                  dangerouslySetInnerHTML={{ __html: previewMarkup }}
                />
              ) : (
                <div className="text-xs text-slate-500 text-center max-w-xs">
                  Fix SVG syntax on the left to preview your vector artwork.
                </div>
              )}
            </div>

            {parsed.ok && (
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
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#2A303E] bg-[#10131A] flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400">
            Scripts &amp; unsafe attributes are stripped automatically; IDs are isolated per layer.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] text-xs text-slate-200"
            >
              Cancel
            </button>
            {!editingLayer && (
              <button
                type="button"
                disabled={!parsed.ok}
                onClick={handleReplaceProject}
                className="px-3 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-medium disabled:opacity-40"
              >
                Import as Full Flag
              </button>
            )}
            <button
              type="button"
              disabled={!parsed.ok}
              onClick={handleConfirmAdd}
              className="px-4 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold disabled:opacity-40"
            >
              {editingLayer ? 'Apply SVG Changes' : 'Add as SVG Layer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
