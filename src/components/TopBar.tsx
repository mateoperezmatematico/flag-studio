import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  Circle,
  Code2,
  Download,
  Flag,
  Grid,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Wind,
} from 'lucide-react';
import type { CustomRatioPreset, FlagCut, FlagDocument, GuideStyle } from '../types/flag';
import { ASPECT_RATIO_PRESETS, FLAG_CUTS } from '../data/palettes';

interface TopBarProps {
  doc: FlagDocument;
  customRatios: CustomRatioPreset[];
  canUndo: boolean;
  canRedo: boolean;
  guideStyle: GuideStyle;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateMeta: (patch: Partial<Pick<FlagDocument, 'name' | 'ratioW' | 'ratioH' | 'cut'>>) => void;
  onAddCustomRatio: (ratioW: number, ratioH: number, note?: string) => boolean;
  onDeleteCustomRatio: (id: string) => void;
  onCycleGuides: () => void;
  onOpenPasteSvg: () => void;
  onOpenMaskModal: () => void;
  onOpenWavePreview: () => void;
  onOpenExport: () => void;
  onResetBlank: () => void;
}

export function TopBar({
  doc,
  customRatios,
  canUndo,
  canRedo,
  guideStyle,
  onUndo,
  onRedo,
  onUpdateMeta,
  onAddCustomRatio,
  onDeleteCustomRatio,
  onCycleGuides,
  onOpenPasteSvg,
  onOpenMaskModal,
  onOpenWavePreview,
  onOpenExport,
  onResetBlank,
}: TopBarProps) {
  const [editingName, setEditingName] = useState(false);
  const [ratioOpen, setRatioOpen] = useState(false);
  const [customH, setCustomH] = useState(String(doc.ratioW));
  const [customW, setCustomW] = useState(String(doc.ratioH));
  const [customNote, setCustomNote] = useState('');
  const ratioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ratioOpen) return;
    setCustomH(String(doc.ratioW));
    setCustomW(String(doc.ratioH));
    const onDown = (e: MouseEvent) => {
      if (ratioRef.current && !ratioRef.current.contains(e.target as Node)) {
        setRatioOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRatioOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [ratioOpen, doc.ratioW, doc.ratioH]);

  const parsedH = Number(customH);
  const parsedW = Number(customW);
  const isCustomValid =
    Number.isFinite(parsedH) && Number.isFinite(parsedW) && parsedH >= 0.1 && parsedW >= 0.1 && parsedH <= 100 && parsedW <= 100;

  const formatNum = (n: number) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2))));
  const currentRatioLabel = `${formatNum(doc.ratioW)}:${formatNum(doc.ratioH)}`;

  return (
    <header className="h-12 bg-[#151821] border-b border-[#2A303E] px-3 flex items-center justify-between gap-3 shrink-0 select-none">
      {/* Brand + Name */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#E5A93C] to-[#B7791F] flex items-center justify-center shadow-inner">
            <Flag className="w-4 h-4 text-[#0D0F14]" strokeWidth={2.5} />
          </div>
          <div className="leading-none hidden sm:block">
            <span className="text-xs font-bold tracking-[0.18em] text-[#E5A93C] uppercase block">
              Vexilla
            </span>
            <span className="text-[10px] text-slate-400 tracking-wider">STUDIO</span>
          </div>
        </div>

        <div className="h-5 w-px bg-[#2A303E]" />

        {editingName ? (
          <input
            autoFocus
            value={doc.name}
            onChange={(e) => onUpdateMeta({ name: e.target.value })}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') setEditingName(false);
            }}
            className="bg-[#0D0F14] border border-[#E5A93C] rounded px-2 py-0.5 text-sm font-medium text-slate-100 outline-none w-48"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingName(true)}
            title="Click to rename flag"
            className="text-sm font-medium text-slate-100 hover:text-[#E5A93C] truncate max-w-[200px] px-1.5 py-0.5 rounded hover:bg-[#1C202B] transition-colors"
          >
            {doc.name}
          </button>
        )}
      </div>

      {/* Center Canvas Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="p-1.5 rounded text-slate-300 hover:bg-[#1C202B] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className="p-1.5 rounded text-slate-300 hover:bg-[#1C202B] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-[#2A303E] mx-1 hidden md:block" />

        {/* Ratio Popover */}
        <div className="relative hidden md:block" ref={ratioRef}>
          <button
            type="button"
            aria-label="Aspect Ratio"
            onClick={() => setRatioOpen((o) => !o)}
            className={`flex items-center gap-1.5 text-xs bg-[#0D0F14] border rounded px-2 py-1 transition-colors ${
              ratioOpen
                ? 'border-[#E5A93C] text-slate-100'
                : 'border-[#2A303E] hover:border-[#3A4255] text-slate-300'
            }`}
          >
            <span className="text-slate-400">Ratio</span>
            <span className="font-mono-code font-medium text-slate-100">{currentRatioLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {ratioOpen && (
            <div className="absolute left-0 top-full mt-1.5 z-50 w-72 bg-[#151821] border border-[#2A303E] rounded-lg shadow-2xl p-3 space-y-3">
              {/* Custom Ratio Form */}
              <div className="space-y-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#E5A93C]">
                  Custom Ratio (Hoist : Fly)
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="flex-1 bg-[#0D0F14] border border-[#2A303E] focus-within:border-[#E5A93C] rounded px-2 py-1 flex items-center justify-between text-xs">
                    <span className="text-slate-400">H</span>
                    <input
                      type="number"
                      aria-label="Custom Hoist"
                      min={0.1}
                      max={100}
                      step="any"
                      value={customH}
                      onChange={(e) => setCustomH(e.target.value)}
                      className="w-14 bg-transparent text-right text-slate-100 outline-none font-mono-code"
                    />
                  </label>
                  <button
                    type="button"
                    title="Swap Hoist and Fly"
                    onClick={() => {
                      const prevH = customH;
                      setCustomH(customW);
                      setCustomW(prevH);
                    }}
                    className="p-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-slate-300"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                  <label className="flex-1 bg-[#0D0F14] border border-[#2A303E] focus-within:border-[#E5A93C] rounded px-2 py-1 flex items-center justify-between text-xs">
                    <span className="text-slate-400">W</span>
                    <input
                      type="number"
                      aria-label="Custom Fly"
                      min={0.1}
                      max={100}
                      step="any"
                      value={customW}
                      onChange={(e) => setCustomW(e.target.value)}
                      className="w-14 bg-transparent text-right text-slate-100 outline-none font-mono-code"
                    />
                  </label>
                </div>

                <input
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Optional label (e.g. Qatar, Banner)"
                  className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#38BDF8] rounded px-2 py-1 text-[11px] text-slate-100 outline-none"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={!isCustomValid}
                    onClick={() => {
                      if (!isCustomValid) return;
                      onUpdateMeta({
                        ratioW: Number(parsedH.toFixed(2)),
                        ratioH: Number(parsedW.toFixed(2)),
                      });
                      setRatioOpen(false);
                    }}
                    className="py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] font-medium text-slate-200 disabled:opacity-40"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    disabled={!isCustomValid}
                    onClick={() => {
                      if (!isCustomValid) return;
                      onAddCustomRatio(parsedH, parsedW, customNote);
                      setCustomNote('');
                      setRatioOpen(false);
                    }}
                    className="py-1.5 rounded bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-[11px] font-bold flex items-center justify-center gap-1 disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" strokeWidth={2.5} />
                    <span>Save Ratio</span>
                  </button>
                </div>
              </div>

              {/* Saved Custom Ratios */}
              {customRatios.length > 0 && (
                <div className="pt-2 border-t border-[#2A303E] space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    My Custom Ratios
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto pr-0.5">
                    {customRatios.map((r) => {
                      const active = doc.ratioW === r.ratioW && doc.ratioH === r.ratioH;
                      return (
                        <div key={r.id} className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateMeta({ ratioW: r.ratioW, ratioH: r.ratioH });
                              setRatioOpen(false);
                            }}
                            className={`flex-1 px-2 py-1 rounded text-left text-[11px] flex items-center justify-between border transition-colors ${
                              active
                                ? 'bg-[#E5A93C]/15 border-[#E5A93C]/60 text-[#E5A93C]'
                                : 'bg-[#1C202B] border-transparent hover:border-[#2A303E] text-slate-200'
                            }`}
                          >
                            <span className="font-mono-code font-medium">{r.label}</span>
                            {r.note && <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{r.note}</span>}
                          </button>
                          <button
                            type="button"
                            title={`Delete ${r.label}`}
                            onClick={() => onDeleteCustomRatio(r.id)}
                            className="p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Standard Presets */}
              <div className="pt-2 border-t border-[#2A303E] space-y-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Standard Presets
                </div>
                <div className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
                  {ASPECT_RATIO_PRESETS.map((r) => {
                    const active = doc.ratioW === r.ratioW && doc.ratioH === r.ratioH;
                    return (
                      <button
                        key={r.label}
                        type="button"
                        onClick={() => {
                          onUpdateMeta({ ratioW: r.ratioW, ratioH: r.ratioH });
                          setRatioOpen(false);
                        }}
                        className={`w-full px-2 py-1 rounded text-left text-[11px] flex items-center justify-between border transition-colors ${
                          active
                            ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                            : 'bg-[#1C202B]/70 border-transparent hover:border-[#2A303E] text-slate-200'
                        }`}
                      >
                        <span className="font-mono-code font-medium">{r.label}</span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[140px]">{r.note}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Flag Cut Selector */}
        <label className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1">
          <span>Cut</span>
          <select
            aria-label="Flag Cut"
            value={doc.cut}
            onChange={(e) => {
              const nextCut = e.target.value as FlagCut;
              if (nextCut === 'custom-svg' && !doc.customMask) {
                onOpenMaskModal();
                return;
              }
              onUpdateMeta({ cut: nextCut });
            }}
            className="bg-transparent text-slate-100 font-medium outline-none cursor-pointer"
          >
            {FLAG_CUTS.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#151821]">
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() =>
            onUpdateMeta({ cut: doc.cut === 'circle' ? 'rectangle' : 'circle' })
          }
          title={doc.cut === 'circle' ? 'Switch back to Rectangle' : 'Crop Flag to Circle Icon'}
          className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1.5 border transition-colors ${
            doc.cut === 'circle'
              ? 'bg-[#E5A93C]/15 border-[#E5A93C]/60 text-[#E5A93C]'
              : 'bg-[#0D0F14] border-[#2A303E] text-slate-300 hover:border-[#3A4255]'
          }`}
        >
          <Circle className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Circle</span>
        </button>

        <button
          type="button"
          onClick={onCycleGuides}
          title={`Guides: ${guideStyle} (Press G to toggle)`}
          className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1.5 border transition-colors ${
            guideStyle !== 'none'
              ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#38BDF8]'
              : 'bg-[#0D0F14] border-[#2A303E] text-slate-300 hover:border-[#3A4255]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span className="hidden xl:inline capitalize">
            {guideStyle === 'none' ? 'Guides' : guideStyle}
          </span>
        </button>

        <button
          type="button"
          onClick={onResetBlank}
          title="Start New Blank Flag"
          className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1C202B] transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenPasteSvg}
          className="px-2.5 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] hover:border-[#E5A93C]/60 text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors"
        >
          <Code2 className="w-3.5 h-3.5 text-[#E5A93C]" />
          <span>Paste SVG</span>
        </button>

        <button
          type="button"
          onClick={onOpenWavePreview}
          className="px-2.5 py-1.5 rounded-md bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs font-medium text-slate-100 flex items-center gap-1.5 transition-colors"
        >
          <Wind className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span className="hidden sm:inline">Wave Preview</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="px-3 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center gap-1.5 shadow transition-colors"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
