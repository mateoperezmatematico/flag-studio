import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileImage, FileCode, X } from 'lucide-react';
import type { FlagDocument } from '../types/flag';
import {
  buildStandaloneSvg,
  copyFlagPngToClipboard,
  downloadTextFile,
  exportFlagRaster,
  getWikimediaAttributions,
} from '../utils/exportFlag';
import { getFlagDimensions } from '../utils/flagGeometry';

interface ExportModalProps {
  doc: FlagDocument;
  onClose: () => void;
}

export function ExportModal({ doc, onClose }: ExportModalProps) {
  const isCircleCut = doc.cut === 'circle';
  const [tab, setTab] = useState<'image' | 'svg'>('image');
  const [format, setFormat] = useState<'png' | 'webp'>('png');
  const [tightCircleCrop, setTightCircleCrop] = useState(true);
  const [targetWidth, setTargetWidth] = useState(isCircleCut ? 512 : 1800);
  const [clothTexture, setClothTexture] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyingImage, setCopyingImage] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const { width: baseW, height: baseH } = getFlagDimensions(doc.ratioW, doc.ratioH);
  const useTightCircle = isCircleCut && tightCircleCrop;
  const targetHeight = useTightCircle ? targetWidth : Math.round((targetWidth / baseW) * baseH);
  const svgCode = useMemo(
    () => buildStandaloneSvg(doc, { width: useTightCircle ? 512 : baseW, tightCircleCrop: useTightCircle }),
    [doc, baseW, useTightCircle]
  );
  const previewSvgText =
    svgCode.length > 120_000
      ? `${svgCode.slice(0, 120_000)}\n\n<!-- Preview truncated (${Math.round(svgCode.length / 1024)} KB total). Copy & Download export the full SVG. -->`
      : svgCode;
  const attributions = useMemo(() => getWikimediaAttributions(doc), [doc]);

  const slug = doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'flag';

  const handleCopySvg = async () => {
    await navigator.clipboard.writeText(svgCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadRaster = async () => {
    setExporting(true);
    try {
      await exportFlagRaster(doc, format, targetWidth, clothTexture, useTightCircle);
    } finally {
      setExporting(false);
    }
  };

  const handleCopyImage = async () => {
    setCopyError(null);
    setCopyingImage(true);
    try {
      await copyFlagPngToClipboard(doc, targetWidth, clothTexture, useTightCircle);
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 1800);
    } catch (err) {
      setCopyError(
        err instanceof Error ? err.message : 'Unable to copy image to clipboard.'
      );
    } finally {
      setCopyingImage(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#151821] border border-[#2A303E] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-4 py-3 border-b border-[#2A303E] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#E5A93C]" />
            <h2 className="text-sm font-semibold text-slate-100">Export Flag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#1C202B] text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-3 flex gap-2 border-b border-[#2A303E]">
          <button
            type="button"
            onClick={() => setTab('image')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              tab === 'image'
                ? 'border-[#E5A93C] text-[#E5A93C]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>High-Res PNG / WebP</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('svg')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              tab === 'svg'
                ? 'border-[#E5A93C] text-[#E5A93C]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Standalone SVG Code</span>
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {isCircleCut && (
            <label className="flex items-center justify-between gap-2 bg-[#0D0F14] border border-[#38BDF8]/30 rounded-lg px-3 py-2 text-xs text-slate-200 cursor-pointer">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={tightCircleCrop}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setTightCircleCrop(next);
                    setTargetWidth(next ? 512 : 1800);
                  }}
                  className="accent-[#38BDF8]"
                />
                <span>Trim transparent side margins to 1:1 square icon</span>
              </div>
              <span className="text-[10px] font-mono-code text-[#38BDF8]">
                {tightCircleCrop ? '1:1 Icon' : `${doc.ratioW}:${doc.ratioH}`}
              </span>
            </label>
          )}

          {tab === 'image' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-300">Format</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['png', 'webp'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFormat(f)}
                        className={`py-2 rounded-lg border text-xs font-semibold uppercase ${
                          format === f
                            ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]'
                            : 'bg-[#1C202B] border-[#2A303E] text-slate-300'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-300">Resolution Preset</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(useTightCircle ? [256, 512, 1024, 2048] : [900, 1800, 2700, 3840]).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setTargetWidth(w)}
                        className={`py-2 rounded-lg border text-[11px] font-mono-code ${
                          targetWidth === w
                            ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                            : 'bg-[#1C202B] border-[#2A303E] text-slate-300'
                        }`}
                      >
                        {w}px
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#0D0F14] border border-[#2A303E] rounded-lg px-3 py-2 text-xs">
                <span className="text-slate-400">Output Dimensions</span>
                <span className="font-mono-code text-slate-100">
                  {targetWidth} × {targetHeight} px ({useTightCircle ? '1:1 Icon' : `${doc.ratioW}:${doc.ratioH}`})
                </span>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clothTexture}
                  onChange={(e) => setClothTexture(e.target.checked)}
                  className="accent-[#E5A93C]"
                />
                <span>Add subtle woven fabric weave texture</span>
              </label>

              {copyError && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {copyError}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={copyingImage || exporting}
                  onClick={handleCopyImage}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {copiedImage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied PNG Image!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{copyingImage ? 'Copying...' : 'Copy Image (PNG)'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={exporting || copyingImage}
                  onClick={handleDownloadRaster}
                  className="flex-1 py-2.5 px-3 rounded-lg bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {exporting
                      ? 'Rendering...'
                      : `Download ${slug}.${format} (${targetWidth}×${targetHeight})`}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <>
              <textarea
                readOnly
                value={previewSvgText}
                rows={12}
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded-lg p-3 text-[11px] font-mono-code text-slate-200 outline-none resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopySvg}
                  className="flex-1 py-2 rounded-lg bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied SVG Code!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy SVG Code</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`${slug}.svg`, svgCode, 'image/svg+xml')}
                  className="flex-1 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {slug}.svg</span>
                </button>
              </div>
            </>
          )}

          {attributions.length > 0 && (
            <div className="p-3 rounded-lg bg-[#1C202B] border border-[#2A303E] space-y-1.5">
              <div className="text-[11px] font-semibold text-[#38BDF8]">
                Wikimedia Commons Attribution
              </div>
              {attributions.map((attr, idx) => (
                <div key={idx} className="text-[11px] text-slate-300 flex items-center justify-between gap-2">
                  <span className="truncate">
                    {attr.title} · {attr.author} ({attr.license})
                  </span>
                  {attr.pageUrl && (
                    <a
                      href={attr.pageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#38BDF8] hover:underline shrink-0 inline-flex items-center gap-0.5"
                    >
                      Source <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
