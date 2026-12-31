import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  ExternalLink,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  Map as MapIcon,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type {
  BlendMode,
  ClipRegion,
  CustomFlagMask,
  CustomRatioPreset,
  DivisionKind,
  FlagCut,
  FlagDocument,
  FlagLayer,
  GuideStyle,
  LayerAlignTarget,
  MaskFitMode,
  PatternLayer,
  PositionedLayer,
  ShapeLayer,
  ShieldDivision,
  ShieldStyle,
} from '../types/flag';
import {
  ASPECT_RATIO_PRESETS,
  CLIP_REGION_OPTIONS,
  DIVISION_OPTIONS,
  FLAG_CUTS,
} from '../data/palettes';
import { SHIELD_DEFS, SHIELD_DIVISIONS } from '../data/shields';
import { CHARGES } from '../data/charges';
import {
  edgePercentToLayerCenter,
  getEffectiveClipRegion,
  getFlagDimensions,
  isPositionedLayer,
  layerCenterToEdgePercent,
} from '../utils/flagGeometry';
import { analyzeFlagDesign } from '../utils/vexillologyCheck';
import { parseAndSanitizeSvg } from '../utils/svgProcessor';
import { ColorInput } from './ColorInput';
import { FlagPreviewSvg } from './FlagPreviewSvg';

interface RightInspectorProps {
  doc: FlagDocument;
  customRatios: CustomRatioPreset[];
  selectedLayer: FlagLayer | null;
  guideStyle: GuideStyle;
  onUpdateDocMeta: (
    patch: Partial<
      Pick<
        FlagDocument,
        | 'name'
        | 'ratioW'
        | 'ratioH'
        | 'cut'
        | 'backgroundColor'
        | 'customMask'
        | 'cutOutlineColor'
        | 'cutOutlineWidth'
        | 'cutShadow'
      >
    >
  ) => void;
  onUpdateCustomMask: (patch: Partial<CustomFlagMask>) => void;
  onMatchRatioToMask: () => void;
  onOpenMaskModal: () => void;
  onPromoteSvgToMask: (layerId: string) => void;
  onAddCustomRatio: (ratioW: number, ratioH: number, note?: string) => boolean;
  onDeleteCustomRatio: (id: string) => void;
  onUpdateLayer: (id: string, patch: Partial<FlagLayer>) => void;
  onAlignLayer: (id: string, align: LayerAlignTarget) => void;
  onSetGuideStyle: (style: GuideStyle) => void;
  onOpenEditSvgModal: (layerId: string) => void;
}

const BLEND_MODES: BlendMode[] = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten'];

export function RightInspector({
  doc,
  customRatios,
  selectedLayer,
  guideStyle,
  onUpdateDocMeta,
  onUpdateCustomMask,
  onMatchRatioToMask,
  onOpenMaskModal,
  onPromoteSvgToMask,
  onAddCustomRatio,
  onDeleteCustomRatio,
  onUpdateLayer,
  onAlignLayer,
  onSetGuideStyle,
  onOpenEditSvgModal,
}: RightInspectorProps) {
  const [lockAspect, setLockAspect] = useState(true);
  const [inlineSvgOpen, setInlineSvgOpen] = useState(false);
  const [inlineSvgError, setInlineSvgError] = useState<string | null>(null);

  const report = useMemo(() => analyzeFlagDesign(doc), [doc]);

  if (!selectedLayer) {
    return (
      <aside className="w-80 bg-[#151821] border-l border-[#2A303E] flex flex-col h-full overflow-y-auto shrink-0">
        <div className="p-3 border-b border-[#2A303E]">
          <div className="text-xs font-semibold text-slate-100">Flag Canvas &amp; Proportions</div>
          <div className="text-[11px] text-slate-400">Select a layer on canvas to edit it</div>
        </div>

        <div className="p-3 space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-medium text-slate-300 block">Flag Name</label>
            <input
              value={doc.name}
              onChange={(e) => onUpdateDocMeta({ name: e.target.value })}
              className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded px-2.5 py-1.5 text-xs text-slate-100 outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-medium text-slate-300">Aspect Ratio (Hoist : Fly)</div>
              {!ASPECT_RATIO_PRESETS.some((p) => p.ratioW === doc.ratioW && p.ratioH === doc.ratioH) &&
                !customRatios.some((r) => r.ratioW === doc.ratioW && r.ratioH === doc.ratioH) && (
                  <button
                    type="button"
                    onClick={() => onAddCustomRatio(doc.ratioW, doc.ratioH)}
                    className="text-[10px] text-[#E5A93C] hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" /> Save {doc.ratioW}:{doc.ratioH}
                  </button>
                )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-xs">
                <span className="text-slate-400">H</span>
                <input
                  type="number"
                  min={0.1}
                  max={100}
                  step="any"
                  value={doc.ratioW}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v > 0) {
                      onUpdateDocMeta({ ratioW: Math.max(0.1, Math.min(100, v)) });
                    }
                  }}
                  className="w-16 bg-transparent text-right text-slate-100 outline-none font-mono-code"
                />
              </label>
              <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-xs">
                <span className="text-slate-400">W</span>
                <input
                  type="number"
                  min={0.1}
                  max={100}
                  step="any"
                  value={doc.ratioH}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v > 0) {
                      onUpdateDocMeta({ ratioH: Math.max(0.1, Math.min(100, v)) });
                    }
                  }}
                  className="w-16 bg-transparent text-right text-slate-100 outline-none font-mono-code"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1">
              {ASPECT_RATIO_PRESETS.slice(0, 6).map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onUpdateDocMeta({ ratioW: p.ratioW, ratioH: p.ratioH })}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono-code border ${
                    doc.ratioW === p.ratioW && doc.ratioH === p.ratioH
                      ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]'
                      : 'bg-[#1C202B] border-[#2A303E] text-slate-300 hover:border-[#3A4255]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              {customRatios.map((r) => (
                <span
                  key={r.id}
                  className={`inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded text-[10px] font-mono-code border ${
                    doc.ratioW === r.ratioW && doc.ratioH === r.ratioH
                      ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                      : 'bg-[#1C202B] border-[#2A303E] text-slate-200 hover:border-[#3A4255]'
                  }`}
                >
                  <button
                    type="button"
                    title={r.note || r.label}
                    onClick={() => onUpdateDocMeta({ ratioW: r.ratioW, ratioH: r.ratioH })}
                  >
                    {r.label}
                  </button>
                  <button
                    type="button"
                    title={`Delete ${r.label}`}
                    onClick={() => onDeleteCustomRatio(r.id)}
                    className="text-slate-400 hover:text-red-400"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-300">Flag Cut / Silhouette</div>
            <div className="grid grid-cols-2 gap-1.5">
              {FLAG_CUTS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.desc}
                  onClick={() => {
                    if (c.id === 'custom-svg' && !doc.customMask) {
                      onOpenMaskModal();
                      return;
                    }
                    onUpdateDocMeta({ cut: c.id as FlagCut });
                  }}
                  className={`px-2 py-1.5 rounded text-[11px] text-left border transition-colors ${
                    doc.cut === c.id
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8] font-medium'
                      : 'bg-[#1C202B] border-[#2A303E] text-slate-300 hover:border-[#3A4255]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {doc.cut === 'custom-svg' && doc.customMask && (
            <div className="p-2.5 rounded-lg bg-[#0D0F14] border border-[#38BDF8]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapIcon className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-100 truncate">
                    {doc.customMask.name}
                  </span>
                </div>
                <button
                  type="button"
                  title="Remove custom mask"
                  onClick={() => onUpdateDocMeta({ cut: 'rectangle', customMask: undefined })}
                  className="p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Mask Fit
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'meet', label: 'Contain' },
                      { id: 'slice', label: 'Cover' },
                      { id: 'none', label: 'Stretch' },
                    ] as { id: MaskFitMode; label: string }[]
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateCustomMask({ fit: m.id })}
                      className={`py-1 rounded text-[10px] border transition-colors ${
                        doc.customMask?.fit === m.id
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8] font-medium'
                          : 'bg-[#1C202B] border-[#2A303E] text-slate-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={onOpenMaskModal}
                  className="py-1.5 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center justify-center gap-1"
                >
                  <Code2 className="w-3 h-3 text-[#E5A93C]" />
                  <span>Edit Mask</span>
                </button>
                <button
                  type="button"
                  onClick={onMatchRatioToMask}
                  className="py-1.5 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#38BDF8]/40 text-[11px] text-[#38BDF8] font-medium"
                >
                  Match Ratio
                </button>
              </div>

              {/* Pan & Zoom Flag Inside Mask */}
              <div className="pt-2 border-t border-[#2A303E] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                    Frame Flag Inside Mask
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateCustomMask({ offsetX: 0, offsetY: 0, zoom: 1 })}
                    className="text-[10px] text-slate-400 hover:text-white flex items-center gap-0.5"
                  >
                    <RotateCcw className="w-2.5 h-2.5" /> Reset
                  </button>
                </div>
                <label className="block space-y-0.5 text-[10px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Pan X</span>
                    <span className="font-mono-code text-slate-200">
                      {Math.round((doc.customMask.offsetX ?? 0) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.8}
                    max={0.8}
                    step={0.02}
                    value={doc.customMask.offsetX ?? 0}
                    onChange={(e) => onUpdateCustomMask({ offsetX: Number(e.target.value) })}
                    className="w-full accent-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-0.5 text-[10px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Pan Y</span>
                    <span className="font-mono-code text-slate-200">
                      {Math.round((doc.customMask.offsetY ?? 0) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.8}
                    max={0.8}
                    step={0.02}
                    value={doc.customMask.offsetY ?? 0}
                    onChange={(e) => onUpdateCustomMask({ offsetY: Number(e.target.value) })}
                    className="w-full accent-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-0.5 text-[10px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Zoom</span>
                    <span className="font-mono-code text-slate-200">
                      {Math.round((doc.customMask.zoom ?? 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={3}
                    step={0.05}
                    value={doc.customMask.zoom ?? 1}
                    onChange={(e) => onUpdateCustomMask({ zoom: Number(e.target.value) })}
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Silhouette Outline & Drop Shadow */}
          <div className="p-2.5 rounded-lg bg-[#0D0F14] border border-[#2A303E] space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Silhouette Outline &amp; Shadow
            </div>
            <label className="block space-y-0.5 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Outline Width</span>
                <span className="font-mono-code text-slate-200">{doc.cutOutlineWidth ?? 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={doc.cutOutlineWidth ?? 0}
                onChange={(e) =>
                  onUpdateDocMeta({
                    cutOutlineWidth: Number(e.target.value),
                    cutOutlineColor: doc.cutOutlineColor || '#FFFFFF',
                  })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>
            {(doc.cutOutlineWidth ?? 0) > 0 && (
              <ColorInput
                label="Outline"
                value={doc.cutOutlineColor || '#FFFFFF'}
                onChange={(hex) => onUpdateDocMeta({ cutOutlineColor: hex })}
              />
            )}
            <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(doc.cutShadow)}
                onChange={(e) => onUpdateDocMeta({ cutShadow: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              <span>Drop shadow behind silhouette</span>
            </label>
          </div>

          <ColorInput
            label="Canvas Base"
            value={doc.backgroundColor}
            onChange={(hex) => onUpdateDocMeta({ backgroundColor: hex })}
            allowTransparent
          />

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-slate-300">Construction Guides</div>
            <div className="grid grid-cols-4 gap-1">
              {(['none', 'halves', 'thirds', 'vexillology'] as GuideStyle[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSetGuideStyle(g)}
                  className={`py-1 rounded text-[10px] capitalize border ${
                    guideStyle === g
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]'
                      : 'bg-[#1C202B] border-[#2A303E] text-slate-400'
                  }`}
                >
                  {g === 'vexillology' ? 'Full' : g}
                </button>
              ))}
            </div>
          </div>

          {/* Vexillology Scorecard */}
          <div className="pt-2 border-t border-[#2A303E] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Vexillology Check</span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  report.score >= 85
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : report.score >= 65
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-red-500/20 text-red-300'
                }`}
              >
                {report.score}/100
              </span>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              {report.colors.map((c) => (
                <span
                  key={c}
                  title={c}
                  className="w-5 h-5 rounded border border-white/20"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <div className="space-y-1.5">
              {report.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-300 leading-snug">
                  {tip.kind === 'good' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <span>{tip.text}</span>
                </div>
              ))}
            </div>

            {/* Small-scale distance test */}
            <div className="pt-1">
              <div className="text-[10px] text-slate-400 mb-1.5">Distance Recognition Test</div>
              <div className="flex items-end gap-3 bg-[#0D0F14] border border-[#2A303E] rounded-lg p-2.5">
                <div className="w-20 aspect-[3/2]">
                  <FlagPreviewSvg doc={doc} />
                </div>
                <div className="w-10 aspect-[3/2]">
                  <FlagPreviewSvg doc={doc} />
                </div>
                <div className="w-6 aspect-[3/2]">
                  <FlagPreviewSvg doc={doc} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  const posLayer: PositionedLayer | null = isPositionedLayer(selectedLayer) ? selectedLayer : null;

  return (
    <aside className="w-80 bg-[#151821] border-l border-[#2A303E] flex flex-col h-full overflow-y-auto shrink-0">
      {/* Layer Header */}
      <div className="p-3 border-b border-[#2A303E] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <input
            value={selectedLayer.name}
            onChange={(e) => onUpdateLayer(selectedLayer.id, { name: e.target.value })}
            className="flex-1 bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded px-2 py-1 text-xs font-semibold text-slate-100 outline-none"
          />
          <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1C202B] text-slate-400">
            {selectedLayer.type}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 items-center">
          <label className="text-[11px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Opacity</span>
              <span className="font-mono-code text-slate-200">{Math.round(selectedLayer.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={selectedLayer.opacity}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { opacity: Number(e.target.value) })}
              className="w-full accent-[#E5A93C]"
            />
          </label>

          <label className="text-[11px] text-slate-400 space-y-1">
            <span>Blend Mode</span>
            <select
              value={selectedLayer.blendMode}
              onChange={(e) => onUpdateLayer(selectedLayer.id, { blendMode: e.target.value as BlendMode })}
              className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-1.5 py-1 text-[11px] text-slate-200 outline-none"
            >
              {BLEND_MODES.map((m) => (
                <option key={m} value={m} className="bg-[#151821]">
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-[11px] text-slate-400">
          <span>Clip / Mashup Region</span>
          <select
            aria-label="Clip Region"
            value={getEffectiveClipRegion(selectedLayer)}
            onChange={(e) => {
              const region = e.target.value as ClipRegion;
              onUpdateLayer(selectedLayer.id, {
                clipRegion: region,
                clipToCanton: region === 'canton',
              });
            }}
            className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 text-[11px] text-slate-200 outline-none"
          >
            {CLIP_REGION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-[#151821]">
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Positioned Transform Section */}
      {posLayer && (
        <div className="p-3 border-b border-[#2A303E] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Transform &amp; Align
            </span>
            <button
              type="button"
              onClick={() => setLockAspect((v) => !v)}
              className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              {lockAspect ? <Lock className="w-3 h-3 text-[#E5A93C]" /> : <Unlock className="w-3 h-3" />}
              <span>Aspect</span>
            </button>
          </div>

          {(() => {
            const { width: canvasW, height: canvasH } = getFlagDimensions(doc.ratioW, doc.ratioH);
            const { xPct, yPct } = layerCenterToEdgePercent(posLayer, canvasW, canvasH);
            return (
              <div className="space-y-1">
                <div className="grid grid-cols-2 gap-2">
                  <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">X %</span>
                    <input
                      type="number"
                      aria-label="X Position Percent"
                      step={1}
                      value={xPct}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isFinite(val)) return;
                        onUpdateLayer(
                          posLayer.id,
                          edgePercentToLayerCenter(posLayer, canvasW, canvasH, { xPct: val })
                        );
                      }}
                      className="w-14 bg-transparent text-right font-mono-code text-slate-100 outline-none"
                    />
                  </label>
                  <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Y %</span>
                    <input
                      type="number"
                      aria-label="Y Position Percent"
                      step={1}
                      value={yPct}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isFinite(val)) return;
                        onUpdateLayer(
                          posLayer.id,
                          edgePercentToLayerCenter(posLayer, canvasW, canvasH, { yPct: val })
                        );
                      }}
                      className="w-14 bg-transparent text-right font-mono-code text-slate-100 outline-none"
                    />
                  </label>
                </div>
                <div className="text-[10px] text-slate-500 flex justify-between px-0.5">
                  <span>0 = Start edge</span>
                  <span>50 = Center</span>
                  <span>100 = End edge</span>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-2 gap-2">
            <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">W</span>
              <input
                type="number"
                min={5}
                max={350}
                step={1}
                value={Math.round(posLayer.width * 100)}
                onChange={(e) => {
                  const nw = Math.max(0.05, Number(e.target.value) / 100);
                  if (lockAspect && posLayer.width > 0) {
                    const ratio = posLayer.height / posLayer.width;
                    onUpdateLayer(posLayer.id, { width: nw, height: Number((nw * ratio).toFixed(3)) });
                  } else {
                    onUpdateLayer(posLayer.id, { width: nw });
                  }
                }}
                className="w-14 bg-transparent text-right font-mono-code text-slate-100 outline-none"
              />
            </label>
            <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">H</span>
              <input
                type="number"
                min={5}
                max={350}
                step={1}
                value={Math.round(posLayer.height * 100)}
                onChange={(e) => {
                  const nh = Math.max(0.05, Number(e.target.value) / 100);
                  if (lockAspect && posLayer.height > 0) {
                    const ratio = posLayer.width / posLayer.height;
                    onUpdateLayer(posLayer.id, { height: nh, width: Number((nh * ratio).toFixed(3)) });
                  } else {
                    onUpdateLayer(posLayer.id, { height: nh });
                  }
                }}
                className="w-14 bg-transparent text-right font-mono-code text-slate-100 outline-none"
              />
            </label>
          </div>

          <div className="space-y-1.5 text-[11px] text-slate-400">
            <div className="flex items-center justify-between">
              <span>Rotation</span>
              <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-1.5 py-0.5 flex items-center gap-0.5 text-[11px]">
                <input
                  type="number"
                  aria-label="Rotation Degrees"
                  min={-180}
                  max={180}
                  step={1}
                  value={posLayer.rotation}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isFinite(v)) return;
                    const clamped = Math.max(-180, Math.min(180, Math.round(v)));
                    onUpdateLayer(posLayer.id, { rotation: clamped });
                  }}
                  className="w-11 bg-transparent text-right font-mono-code text-slate-100 outline-none"
                />
                <span className="text-slate-500">°</span>
              </label>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={posLayer.rotation}
              onChange={(e) => onUpdateLayer(posLayer.id, { rotation: Number(e.target.value) })}
              className="w-full accent-[#E5A93C]"
            />
            <div className="grid grid-cols-6 gap-1">
              {([-90, 0, 90, 180] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => onUpdateLayer(posLayer.id, { rotation: deg })}
                  className={`py-1 rounded border text-[10px] font-mono-code transition-colors ${
                    posLayer.rotation === deg
                      ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                      : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                  }`}
                >
                  {deg}°
                </button>
              ))}
              <button
                type="button"
                title="Flip Horizontal"
                onClick={() => onUpdateLayer(posLayer.id, { flipX: !posLayer.flipX })}
                className={`py-1 rounded border flex items-center justify-center transition-colors ${
                  posLayer.flipX
                    ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                    : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Flip Vertical"
                onClick={() => onUpdateLayer(posLayer.id, { flipY: !posLayer.flipY })}
                className={`py-1 rounded border flex items-center justify-center transition-colors ${
                  posLayer.flipY
                    ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                    : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                }`}
              >
                <FlipVertical2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-medium text-slate-400">Snap to Corners &amp; Sides</div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'top-left', label: '↖ Top-Left' },
                  { id: 'top', label: '↑ Top' },
                  { id: 'top-right', label: '↗ Top-Right' },
                  { id: 'left', label: '← Left' },
                  { id: 'center', label: '• Center' },
                  { id: 'right', label: '→ Right' },
                  { id: 'bottom-left', label: '↙ Bot-Left' },
                  { id: 'bottom', label: '↓ Bottom' },
                  { id: 'bottom-right', label: '↘ Bot-Right' },
                ] as { id: LayerAlignTarget; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={`Snap ${item.label}`}
                  onClick={() => onAlignLayer(posLayer.id, item.id)}
                  className="py-1 rounded bg-[#1C202B] hover:bg-[#38BDF8]/15 hover:border-[#38BDF8]/50 hover:text-[#38BDF8] border border-[#2A303E] text-[10px] text-slate-300 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => onAlignLayer(posLayer.id, 'hoist')}
                className="py-1 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[10px] text-slate-300"
              >
                Hoist
              </button>
              <button
                type="button"
                onClick={() => onAlignLayer(posLayer.id, 'fly')}
                className="py-1 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[10px] text-slate-300"
              >
                Fly
              </button>
              <button
                type="button"
                onClick={() => onAlignLayer(posLayer.id, 'canton')}
                className="py-1 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[10px] text-slate-300"
              >
                Canton
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Type-Specific Editors */}
      <div className="p-3 space-y-3">
        {selectedLayer.type === 'division' && (
          <>
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Division Pattern
              </div>
              <select
                value={selectedLayer.kind}
                onChange={(e) => {
                  const kind = e.target.value as DivisionKind;
                  const opt = DIVISION_OPTIONS.find((d) => d.kind === kind);
                  onUpdateLayer(selectedLayer.id, {
                    kind,
                    colors: opt ? [...opt.defaultColors] : selectedLayer.colors,
                  });
                }}
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                {DIVISION_OPTIONS.map((d) => (
                  <option key={d.kind} value={d.kind} className="bg-[#151821]">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Field Colors
                </span>
                {(selectedLayer.kind === 'horizontal-stripes' ||
                  selectedLayer.kind === 'vertical-stripes' ||
                  selectedLayer.kind === 'wavy-stripes' ||
                  selectedLayer.kind === 'seychelles-rays') && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(selectedLayer.id, {
                        colors: [...selectedLayer.colors, '#FFFFFF'],
                      })
                    }
                    className="text-[10px] text-[#38BDF8] hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" /> Add Band
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {selectedLayer.colors.map((c, idx) => (
                  <div key={idx} className="flex items-center gap-1">
                    <div className="flex-1">
                      <ColorInput
                        label={`Color ${idx + 1}`}
                        value={c}
                        allowTransparent
                        onChange={(hex) => {
                          const next = [...selectedLayer.colors];
                          next[idx] = hex;
                          onUpdateLayer(selectedLayer.id, { colors: next });
                        }}
                      />
                    </div>
                    {(selectedLayer.kind === 'horizontal-stripes' ||
                      selectedLayer.kind === 'vertical-stripes') &&
                      selectedLayer.colors.length > 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = selectedLayer.colors.filter((_, i) => i !== idx);
                            onUpdateLayer(selectedLayer.id, { colors: next });
                          }}
                          className="p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                  </div>
                ))}
              </div>
            </div>

            {(selectedLayer.kind === 'nordic-cross' ||
              selectedLayer.kind === 'symmetric-cross' ||
              selectedLayer.kind === 'saltire' ||
              selectedLayer.kind === 'diagonal-bend' ||
              selectedLayer.kind === 'diagonal-sinister' ||
              selectedLayer.kind === 'pall') && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Band / Cross Thickness</span>
                  <span className="font-mono-code text-slate-200">
                    {Math.round(selectedLayer.crossThickness * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.45}
                  step={0.01}
                  value={selectedLayer.crossThickness}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { crossThickness: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}

            {selectedLayer.kind === 'nordic-cross' && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Hoist Cross Offset</span>
                  <span className="font-mono-code text-slate-200">
                    {Math.round(selectedLayer.crossOffset * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={0.5}
                  step={0.01}
                  value={selectedLayer.crossOffset}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { crossOffset: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}

            {(selectedLayer.kind === 'nordic-cross' ||
              selectedLayer.kind === 'symmetric-cross' ||
              selectedLayer.kind === 'saltire' ||
              selectedLayer.kind === 'chevron' ||
              selectedLayer.kind === 'pall') && (
              <div className="pt-2 border-t border-[#2A303E] space-y-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Fimbriation (Border Outline)
                </div>
                <ColorInput
                  label="Fimbriation"
                  value={selectedLayer.fimbriationColor || '#FFFFFF'}
                  onChange={(hex) =>
                    onUpdateLayer(selectedLayer.id, {
                      fimbriationColor: hex,
                      fimbriationWidth: selectedLayer.fimbriationWidth || 0.04,
                    })
                  }
                />
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Fimbriation Width</span>
                    <span className="font-mono-code text-slate-200">
                      {Math.round((selectedLayer.fimbriationWidth || 0) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.14}
                    step={0.005}
                    value={selectedLayer.fimbriationWidth || 0}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { fimbriationWidth: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
              </div>
            )}

            {selectedLayer.kind === 'canton' && (
              <div className="space-y-2">
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Canton Width</span>
                    <span>{Math.round(selectedLayer.cantonWidth * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={0.7}
                    step={0.01}
                    value={selectedLayer.cantonWidth}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { cantonWidth: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Canton Height</span>
                    <span>{Math.round(selectedLayer.cantonHeight * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.01}
                    value={selectedLayer.cantonHeight}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { cantonHeight: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
              </div>
            )}

            {(selectedLayer.kind === 'chevron' || selectedLayer.kind === 'pall') && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Triangle Depth</span>
                  <span>{Math.round(selectedLayer.chevronDepth * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.01}
                  value={selectedLayer.chevronDepth}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { chevronDepth: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}

            {selectedLayer.kind === 'rays' && (
              <div className="space-y-2">
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Ray Count</span>
                    <span>{selectedLayer.rayCount}</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={36}
                    step={2}
                    value={selectedLayer.rayCount}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { rayCount: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Origin X</span>
                    <span>{Math.round(selectedLayer.rayCenterX * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={selectedLayer.rayCenterX}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { rayCenterX: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
              </div>
            )}

            {(selectedLayer.kind === 'serrated' || selectedLayer.kind === 'wavy-stripes') && (
              <div className="space-y-2 pt-1 border-t border-[#2A303E]">
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>{selectedLayer.kind === 'serrated' ? 'Tooth Count' : 'Wave Cycles'}</span>
                    <span>{selectedLayer.rayCount}</span>
                  </div>
                  <input
                    type="range"
                    min={selectedLayer.kind === 'serrated' ? 3 : 1}
                    max={selectedLayer.kind === 'serrated' ? 24 : 10}
                    step={1}
                    value={selectedLayer.rayCount}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { rayCount: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>{selectedLayer.kind === 'serrated' ? 'Tooth Depth' : 'Wave Amplitude'}</span>
                    <span>{Math.round(selectedLayer.crossThickness * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.45}
                    step={0.01}
                    value={selectedLayer.crossThickness}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { crossThickness: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
                {selectedLayer.kind === 'serrated' && (
                  <label className="block space-y-1 text-[11px] text-slate-400">
                    <div className="flex justify-between">
                      <span>Hoist Width</span>
                      <span>{Math.round(selectedLayer.chevronDepth * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.12}
                      max={0.65}
                      step={0.01}
                      value={selectedLayer.chevronDepth}
                      onChange={(e) =>
                        onUpdateLayer(selectedLayer.id, { chevronDepth: Number(e.target.value) })
                      }
                      className="w-full accent-[#E5A93C]"
                    />
                  </label>
                )}
              </div>
            )}

            {selectedLayer.kind === 'border' && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Border Width</span>
                  <span>{Math.round(selectedLayer.borderWidth * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.02}
                  max={0.22}
                  step={0.01}
                  value={selectedLayer.borderWidth}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { borderWidth: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}
          </>
        )}

        {selectedLayer.type === 'shape' && (
          <>
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Shape Geometry
              </div>
              <select
                value={selectedLayer.shape}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { shape: e.target.value as ShapeLayer['shape'] })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                <option value="star">Star</option>
                <option value="circle">Circle / Sun Disc</option>
                <option value="ellipse">Ellipse</option>
                <option value="polygon">Regular Polygon / Lozenge</option>
                <option value="crescent">Crescent</option>
                <option value="ring">Annular Ring</option>
                <option value="rect">Rectangle</option>
              </select>
            </div>

            <ColorInput
              label="Fill Color"
              value={selectedLayer.fill}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { fill: hex })}
            />
            <ColorInput
              label="Stroke"
              value={selectedLayer.stroke}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { stroke: hex })}
            />
            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Stroke Width</span>
                <span>{selectedLayer.strokeWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={selectedLayer.strokeWidth}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { strokeWidth: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>

            {(selectedLayer.shape === 'star' || selectedLayer.shape === 'polygon') && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Points / Sides</span>
                  <span>{selectedLayer.points}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={24}
                  step={1}
                  value={selectedLayer.points}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { points: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}

            {(selectedLayer.shape === 'star' || selectedLayer.shape === 'ring') && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Inner Radius</span>
                  <span>{Math.round(selectedLayer.innerRadius * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.9}
                  step={0.02}
                  value={selectedLayer.innerRadius}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { innerRadius: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}

            {selectedLayer.shape === 'crescent' && (
              <label className="block space-y-1 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Crescent Cutout</span>
                  <span>{Math.round(selectedLayer.crescentOffset * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.08}
                  max={0.65}
                  step={0.02}
                  value={selectedLayer.crescentOffset}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { crescentOffset: Number(e.target.value) })
                  }
                  className="w-full accent-[#E5A93C]"
                />
              </label>
            )}
          </>
        )}

        {selectedLayer.type === 'charge' && (
          <>
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Heraldic Charge
              </div>
              <select
                value={selectedLayer.chargeId}
                onChange={(e) => {
                  const found = CHARGES.find((c) => c.id === e.target.value);
                  onUpdateLayer(selectedLayer.id, {
                    chargeId: e.target.value,
                    name: found?.name ?? selectedLayer.name,
                  });
                }}
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                {CHARGES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#151821]">
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            <ColorInput
              label="Primary"
              value={selectedLayer.fill}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { fill: hex })}
            />
            <ColorInput
              label="Accent"
              value={selectedLayer.secondaryFill}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { secondaryFill: hex })}
            />
            <ColorInput
              label="Outline"
              value={selectedLayer.stroke}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { stroke: hex })}
            />
            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Outline Width</span>
                <span>{selectedLayer.strokeWidth}</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={selectedLayer.strokeWidth}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { strokeWidth: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>
          </>
        )}

        {selectedLayer.type === 'shield' && (
          <>
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Escutcheon Silhouette
              </div>
              <select
                value={selectedLayer.shieldStyle}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { shieldStyle: e.target.value as ShieldStyle })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                {SHIELD_DEFS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#151821]">
                    {s.name} ({s.origin})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Shield Division
              </div>
              <select
                value={selectedLayer.division}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { division: e.target.value as ShieldDivision })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                {SHIELD_DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id} className="bg-[#151821]">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              {selectedLayer.colors.slice(0, SHIELD_DIVISIONS.find((d) => d.id === selectedLayer.division)?.colorCount ?? 2).map((c, idx) => (
                <ColorInput
                  key={idx}
                  label={`Quarter ${idx + 1}`}
                  value={c}
                  onChange={(hex) => {
                    const next = [...selectedLayer.colors];
                    next[idx] = hex;
                    onUpdateLayer(selectedLayer.id, { colors: next });
                  }}
                />
              ))}
            </div>

            <ColorInput
              label="Rim Color"
              value={selectedLayer.borderColor}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { borderColor: hex })}
            />
            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Rim Width</span>
                <span>{selectedLayer.borderWidth}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={selectedLayer.borderWidth}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { borderWidth: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>

            <div className="pt-2 border-t border-[#2A303E] space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Inescutcheon / Crest Charge
              </div>
              <select
                value={selectedLayer.innerChargeId || ''}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, {
                    innerChargeId: e.target.value || undefined,
                    innerChargeColor: selectedLayer.innerChargeColor || '#FFFFFF',
                  })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                <option value="">None</option>
                {CHARGES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#151821]">
                    {c.name}
                  </option>
                ))}
              </select>
              {selectedLayer.innerChargeId && (
                <>
                  <ColorInput
                    label="Crest Fill"
                    value={selectedLayer.innerChargeColor || '#FFFFFF'}
                    onChange={(hex) => onUpdateLayer(selectedLayer.id, { innerChargeColor: hex })}
                  />
                  <label className="block space-y-1 text-[11px] text-slate-400">
                    <div className="flex justify-between">
                      <span>Crest Scale</span>
                      <span>{Math.round((selectedLayer.innerChargeScale ?? 0.52) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={0.8}
                      step={0.02}
                      value={selectedLayer.innerChargeScale ?? 0.52}
                      onChange={(e) =>
                        onUpdateLayer(selectedLayer.id, {
                          innerChargeScale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#E5A93C]"
                    />
                  </label>
                </>
              )}
            </div>
          </>
        )}

        {selectedLayer.type === 'svg' && (
          <>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onOpenEditSvgModal(selectedLayer.id)}
                className="flex-1 py-1.5 px-2.5 rounded bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Open SVG Editor</span>
              </button>
              <button
                type="button"
                onClick={() => setInlineSvgOpen((v) => !v)}
                className="py-1.5 px-2.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-xs text-slate-200"
              >
                {inlineSvgOpen ? 'Hide' : 'Inline'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onPromoteSvgToMask(selectedLayer.id)}
                className="py-1.5 px-2 rounded bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/50 text-[#38BDF8] text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Use as Mask</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const { width: cw, height: ch } = getFlagDimensions(doc.ratioW, doc.ratioH);
                  onUpdateLayer(selectedLayer.id, {
                    x: 0.5,
                    y: 0.5,
                    width: Number((cw / ch).toFixed(4)),
                    height: 1,
                    rotation: 0,
                    preserveAspectRatio: false,
                  });
                }}
                className="py-1.5 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-slate-200 text-[11px] font-medium"
              >
                Fill Flag Canvas
              </button>
            </div>

            {inlineSvgOpen && (
              selectedLayer.rawSvg.length > 80_000 ? (
                <div className="p-2.5 rounded bg-[#0D0F14] border border-[#2A303E] text-[11px] text-slate-400 space-y-1">
                  <div className="font-semibold text-slate-200">
                    Large SVG ({Math.round(selectedLayer.rawSvg.length / 1024)} KB)
                  </div>
                  <div>
                    Inline editing is disabled for large SVGs. Use the Color Remapper below or click
                    Open SVG Editor.
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <textarea
                    value={selectedLayer.rawSvg}
                    onChange={(e) => {
                      const nextRaw = e.target.value;
                      const res = parseAndSanitizeSvg(nextRaw, selectedLayer.id);
                      if (!res.ok) {
                        setInlineSvgError(res.error);
                        onUpdateLayer(selectedLayer.id, { rawSvg: nextRaw });
                      } else {
                        setInlineSvgError(null);
                        const nextMap: Record<string, string> = {};
                        for (const c of res.detectedColors) {
                          nextMap[c] = selectedLayer.colorMap[c] || c;
                        }
                        onUpdateLayer(selectedLayer.id, {
                          rawSvg: res.sanitizedSvg,
                          viewBox: res.viewBox,
                          colorMap: nextMap,
                        });
                      }
                    }}
                    rows={6}
                    className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#38BDF8] rounded p-2 text-[10px] font-mono-code text-slate-200 outline-none"
                  />
                  {inlineSvgError && <div className="text-[10px] text-red-400">{inlineSvgError}</div>}
                </div>
              )
            )}

            <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedLayer.preserveAspectRatio}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { preserveAspectRatio: e.target.checked })
                }
                className="accent-[#E5A93C]"
              />
              <span>Preserve SVG Aspect Ratio</span>
            </label>

            {/* Monochrome Tint Override */}
            <div className="pt-2 border-t border-[#2A303E] space-y-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(selectedLayer.useTint)}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, {
                      useTint: e.target.checked,
                      tintColor: selectedLayer.tintColor || '#FACC15',
                    })
                  }
                  className="accent-[#E5A93C]"
                />
                <span>Monochrome Silhouette Tint</span>
              </label>
              {selectedLayer.useTint && (
                <ColorInput
                  label="Tint Color"
                  value={selectedLayer.tintColor || '#FACC15'}
                  onChange={(hex) => onUpdateLayer(selectedLayer.id, { tintColor: hex })}
                />
              )}
            </div>

            {/* Detected Color Remapper */}
            {!selectedLayer.useTint && (
              <div className="pt-2 border-t border-[#2A303E] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    SVG Color Remapper ({Object.keys(selectedLayer.colorMap).length})
                  </span>
                  {Object.keys(selectedLayer.colorMap).length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const reset: Record<string, string> = {};
                        for (const k of Object.keys(selectedLayer.colorMap)) reset[k] = k;
                        onUpdateLayer(selectedLayer.id, { colorMap: reset });
                      }}
                      className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw className="w-2.5 h-2.5" /> Reset
                    </button>
                  )}
                </div>

                {Object.keys(selectedLayer.colorMap).length === 0 ? (
                  <div className="text-[11px] text-slate-500">
                    No explicit hex/named colors detected in this SVG.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {Object.entries(selectedLayer.colorMap)
                      .slice(0, 16)
                      .map(([origHex, mappedHex]) => (
                        <ColorInput
                          key={origHex}
                          label={origHex}
                          value={mappedHex}
                          onChange={(hex) =>
                            onUpdateLayer(selectedLayer.id, {
                              colorMap: { ...selectedLayer.colorMap, [origHex]: hex },
                            })
                          }
                        />
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Wikimedia Attribution */}
            {selectedLayer.source?.provider === 'wikimedia' && (
              <div className="p-2.5 rounded-lg bg-[#1C202B] border border-[#2A303E] space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                  Wikimedia Commons Source
                </div>
                <div className="text-[11px] text-slate-200 font-medium truncate">
                  {selectedLayer.source.title}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  Author: {selectedLayer.source.author}
                </div>
                <div className="text-[10px] text-slate-400">
                  License: {selectedLayer.source.license}
                </div>
                {selectedLayer.source.pageUrl && (
                  <a
                    href={selectedLayer.source.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] text-[#38BDF8] hover:underline pt-0.5"
                  >
                    <span>View Commons File</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            )}
          </>
        )}

        {selectedLayer.type === 'pattern' && (
          <>
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Array / Semé Pattern
              </div>
              <select
                value={selectedLayer.patternKind}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, {
                    patternKind: e.target.value as PatternLayer['patternKind'],
                  })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                <option value="star-circle">Circle of Charges (EU / Betsy Ross)</option>
                <option value="star-grid">Grid Array (US-style)</option>
                <option value="seme">Staggered Semé Pattern</option>
              </select>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Repeated Charge
              </div>
              <select
                value={selectedLayer.chargeId}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { chargeId: e.target.value })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              >
                {CHARGES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#151821]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <ColorInput
              label="Charge Fill"
              value={selectedLayer.fill}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { fill: hex })}
            />
            <ColorInput
              label="Accent"
              value={selectedLayer.stroke}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { stroke: hex })}
            />

            {selectedLayer.patternKind === 'star-circle' ? (
              <>
                <label className="block space-y-1 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Count</span>
                    <span>{selectedLayer.count}</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={36}
                    step={1}
                    value={selectedLayer.count}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { count: Number(e.target.value) })
                    }
                    className="w-full accent-[#E5A93C]"
                  />
                </label>
                <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedLayer.rotateOutward}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { rotateOutward: e.target.checked })
                    }
                    className="accent-[#38BDF8]"
                  />
                  <span>Rotate charges radially outward</span>
                </label>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Rows</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={selectedLayer.rows}
                      onChange={(e) =>
                        onUpdateLayer(selectedLayer.id, {
                          rows: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                        })
                      }
                      className="w-12 bg-transparent text-right font-mono-code text-slate-100 outline-none"
                    />
                  </label>
                  <label className="bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Cols</span>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={selectedLayer.cols}
                      onChange={(e) =>
                        onUpdateLayer(selectedLayer.id, {
                          cols: Math.max(1, Math.min(16, Number(e.target.value) || 1)),
                        })
                      }
                      className="w-12 bg-transparent text-right font-mono-code text-slate-100 outline-none"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedLayer.staggered}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { staggered: e.target.checked })
                    }
                    className="accent-[#38BDF8]"
                  />
                  <span>Stagger alternating rows</span>
                </label>
              </>
            )}

            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Item Scale</span>
                <span>{Math.round(selectedLayer.itemScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={selectedLayer.patternKind === 'star-circle' ? 0.05 : 0.2}
                max={selectedLayer.patternKind === 'star-circle' ? 0.4 : 1.0}
                step={0.02}
                value={selectedLayer.itemScale}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { itemScale: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>
          </>
        )}

        {selectedLayer.type === 'text' && (
          <>
            <div className="space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Motto / Inscription
              </div>
              <input
                value={selectedLayer.text}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, {
                    text: e.target.value,
                    name: e.target.value || 'Motto Text',
                  })
                }
                className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded px-2 py-1.5 text-xs text-slate-100 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] text-slate-400 space-y-1">
                <span>Font Family</span>
                <select
                  value={selectedLayer.fontFamily}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { fontFamily: e.target.value })}
                  className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 text-xs text-slate-100"
                >
                  <option value="Cinzel">Cinzel (Heraldic)</option>
                  <option value="Inter">Inter (Modern)</option>
                  <option value="Georgia">Georgia (Serif)</option>
                  <option value="Impact">Impact (Bold)</option>
                  <option value="JetBrains Mono">Mono</option>
                </select>
              </label>

              <label className="text-[11px] text-slate-400 space-y-1">
                <span>Size</span>
                <input
                  type="number"
                  min={10}
                  max={260}
                  value={selectedLayer.fontSize}
                  onChange={(e) =>
                    onUpdateLayer(selectedLayer.id, { fontSize: Number(e.target.value) || 32 })
                  }
                  className="w-full bg-[#0D0F14] border border-[#2A303E] rounded px-2 py-1 text-xs text-slate-100 font-mono-code"
                />
              </label>
            </div>

            <ColorInput
              label="Text Fill"
              value={selectedLayer.fill}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { fill: hex })}
            />
            <ColorInput
              label="Outline"
              value={selectedLayer.stroke}
              onChange={(hex) => onUpdateLayer(selectedLayer.id, { stroke: hex })}
            />

            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Outline Width</span>
                <span className="font-mono-code text-slate-200">{selectedLayer.strokeWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={selectedLayer.strokeWidth}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { strokeWidth: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>

            <div className="space-y-1 text-[11px] text-slate-400">
              <div className="flex items-center justify-between">
                <span>Rotation &amp; Mirror</span>
                <span className="font-mono-code text-slate-200">{selectedLayer.rotation}°</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {([-90, 0, 90, 180] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => onUpdateLayer(selectedLayer.id, { rotation: deg })}
                    className={`py-1 rounded border text-[10px] font-mono-code transition-colors ${
                      selectedLayer.rotation === deg
                        ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                        : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
                <button
                  type="button"
                  title="Mirror Text Horizontally"
                  onClick={() => onUpdateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX })}
                  className={`py-1 rounded border flex items-center justify-center transition-colors ${
                    selectedLayer.flipX
                      ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                      : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Mirror Text Vertically"
                  onClick={() => onUpdateLayer(selectedLayer.id, { flipY: !selectedLayer.flipY })}
                  className={`py-1 rounded border flex items-center justify-center transition-colors ${
                    selectedLayer.flipY
                      ? 'bg-[#E5A93C]/20 border-[#E5A93C]/60 text-[#E5A93C]'
                      : 'bg-[#1C202B] hover:bg-[#252A38] border-[#2A303E] text-slate-300'
                  }`}
                >
                  <FlipVertical2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Letter Spacing</span>
                <span>{selectedLayer.letterSpacing}px</span>
              </div>
              <input
                type="range"
                min={-2}
                max={20}
                step={0.5}
                value={selectedLayer.letterSpacing}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { letterSpacing: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>

            <label className="block space-y-1 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>Curved Motto Arc</span>
                <span>{selectedLayer.arcRadius}</span>
              </div>
              <input
                type="range"
                min={-160}
                max={160}
                step={5}
                value={selectedLayer.arcRadius}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { arcRadius: Number(e.target.value) })
                }
                className="w-full accent-[#E5A93C]"
              />
            </label>
          </>
        )}
      </div>
    </aside>
  );
}
