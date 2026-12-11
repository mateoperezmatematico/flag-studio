import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { DivisionKind, FlagDocument, FlagPreset } from '../types/flag';
import { DIVISION_OPTIONS } from '../data/palettes';
import { FLAG_PRESETS } from '../data/presets';
import { buildDivisionSvg } from '../utils/flagGeometry';
import { FlagPreviewSvg } from './FlagPreviewSvg';

interface PresetsPanelProps {
  onLoadPreset: (preset: FlagPreset) => void;
  onSelectDivision: (kind: DivisionKind, colors: string[]) => void;
}

const CATEGORIES: Array<'All' | FlagPreset['category']> = [
  'All',
  'National',
  'Heraldic',
  'Naval',
  'Regional',
];

export function PresetsPanel({ onLoadPreset, onSelectDivision }: PresetsPanelProps) {
  const [tab, setTab] = useState<'flags' | 'divisions'>('flags');
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<'All' | FlagPreset['category']>('All');

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FLAG_PRESETS.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [search, cat]);

  return (
    <div className="flex flex-col h-full">
      {/* Sub-tabs */}
      <div className="p-2 border-b border-[#2A303E] flex gap-1">
        <button
          type="button"
          onClick={() => setTab('flags')}
          className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
            tab === 'flags'
              ? 'bg-[#E5A93C] text-[#0D0F14] font-semibold'
              : 'bg-[#1C202B] text-slate-300 hover:bg-[#252A38]'
          }`}
        >
          Pre-Made Flags
        </button>
        <button
          type="button"
          onClick={() => setTab('divisions')}
          className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
            tab === 'divisions'
              ? 'bg-[#E5A93C] text-[#0D0F14] font-semibold'
              : 'bg-[#1C202B] text-slate-300 hover:bg-[#252A38]'
          }`}
        >
          Field Divisions
        </button>
      </div>

      {tab === 'flags' ? (
        <>
          <div className="p-2.5 space-y-2 border-b border-[#2A303E]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter flags (UK, Canada, Royal...)"
                className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                    cat === c
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                      : 'bg-[#1C202B] text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 grid grid-cols-2 gap-2 content-start">
            {filteredPresets.map((preset) => {
              const previewDoc: FlagDocument = {
                ...preset.document,
                id: preset.id,
                updatedAt: 0,
              };
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onLoadPreset(preset)}
                  title={preset.description}
                  className="group text-left bg-[#1C202B] hover:bg-[#242937] border border-[#2A303E] hover:border-[#E5A93C]/60 rounded-lg p-1.5 transition-all"
                >
                  <div className="aspect-[3/2] w-full rounded overflow-hidden studio-checkerboard-sm flex items-center justify-center p-0.5">
                    <FlagPreviewSvg doc={previewDoc} className="w-full h-full drop-shadow" />
                  </div>
                  <div className="mt-1.5 px-0.5">
                    <div className="text-[11px] font-semibold text-slate-100 truncate group-hover:text-[#E5A93C]">
                      {preset.name}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate">
                      {preset.document.ratioW}:{preset.document.ratioH} · {preset.category}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto p-2.5 grid grid-cols-2 gap-2 content-start">
          {DIVISION_OPTIONS.map((divOpt) => {
            const markup = buildDivisionSvg(
              {
                id: 'preview',
                name: divOpt.label,
                type: 'division',
                visible: true,
                locked: false,
                opacity: 1,
                blendMode: 'normal',
                kind: divOpt.kind,
                colors: divOpt.defaultColors,
                crossThickness: 0.2,
                crossOffset: 0.36,
                cantonWidth: 0.44,
                cantonHeight: 0.52,
                chevronDepth: 0.44,
                rayCount: 16,
                rayCenterX: 0.4,
                rayCenterY: 0.5,
                borderWidth: 0.1,
              },
              150,
              100
            );
            return (
              <button
                key={divOpt.kind}
                type="button"
                onClick={() => onSelectDivision(divOpt.kind, divOpt.defaultColors)}
                className="group text-left bg-[#1C202B] hover:bg-[#242937] border border-[#2A303E] hover:border-[#E5A93C]/60 rounded-lg p-1.5 transition-all"
              >
                <div className="aspect-[3/2] w-full rounded overflow-hidden border border-white/10">
                  <svg
                    viewBox="0 0 150 100"
                    className="w-full h-full"
                    dangerouslySetInnerHTML={{ __html: markup }}
                  />
                </div>
                <div className="mt-1 text-[11px] font-medium text-slate-200 truncate group-hover:text-[#E5A93C]">
                  {divOpt.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
