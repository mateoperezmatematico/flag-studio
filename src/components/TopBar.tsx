import { useState } from 'react';
import {
  Circle,
  Code2,
  Download,
  Flag,
  Grid,
  Redo2,
  RotateCcw,
  Undo2,
  Wind,
} from 'lucide-react';
import type { FlagCut, FlagDocument, GuideStyle } from '../types/flag';
import { ASPECT_RATIO_PRESETS, FLAG_CUTS } from '../data/palettes';

interface TopBarProps {
  doc: FlagDocument;
  canUndo: boolean;
  canRedo: boolean;
  guideStyle: GuideStyle;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateMeta: (patch: Partial<Pick<FlagDocument, 'name' | 'ratioW' | 'ratioH' | 'cut'>>) => void;
  onCycleGuides: () => void;
  onOpenPasteSvg: () => void;
  onOpenWavePreview: () => void;
  onOpenExport: () => void;
  onResetBlank: () => void;
}

export function TopBar({
  doc,
  canUndo,
  canRedo,
  guideStyle,
  onUndo,
  onRedo,
  onUpdateMeta,
  onCycleGuides,
  onOpenPasteSvg,
  onOpenWavePreview,
  onOpenExport,
  onResetBlank,
}: TopBarProps) {
  const [editingName, setEditingName] = useState(false);

  const currentRatioValue = `${doc.ratioW}:${doc.ratioH}`;
  const matchingPreset = ASPECT_RATIO_PRESETS.find((r) => `${r.ratioW}:${r.ratioH}` === currentRatioValue);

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

        {/* Ratio Selector */}
        <label className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1">
          <span>Ratio</span>
          <select
            aria-label="Aspect Ratio"
            value={matchingPreset ? currentRatioValue : 'custom'}
            onChange={(e) => {
              const found = ASPECT_RATIO_PRESETS.find((r) => `${r.ratioW}:${r.ratioH}` === e.target.value);
              if (found) onUpdateMeta({ ratioW: found.ratioW, ratioH: found.ratioH });
            }}
            className="bg-transparent text-slate-100 font-medium outline-none cursor-pointer"
          >
            {ASPECT_RATIO_PRESETS.map((r) => (
              <option key={r.label} value={`${r.ratioW}:${r.ratioH}`} className="bg-[#151821]">
                {r.label} ({r.note})
              </option>
            ))}
            {!matchingPreset && (
              <option value="custom" className="bg-[#151821]">
                {doc.ratioW}:{doc.ratioH} (Custom)
              </option>
            )}
          </select>
        </label>

        {/* Flag Cut Selector */}
        <label className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1">
          <span>Cut</span>
          <select
            aria-label="Flag Cut"
            value={doc.cut}
            onChange={(e) => onUpdateMeta({ cut: e.target.value as FlagCut })}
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
