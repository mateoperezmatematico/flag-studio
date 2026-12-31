import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Grid2x2,
  Group,
  Layers,
  Lock,
  Plus,
  Shapes,
  Shield,
  Sparkles,
  Trash2,
  Type,
  Ungroup,
  Unlock,
} from 'lucide-react';
import type { FlagLayer, ShapeLayer } from '../types/flag';

interface LayersPanelProps {
  layers: FlagLayer[];
  selectedLayerId: string | null;
  selectedLayerIds: string[];
  onSelect: (id: string) => void;
  onToggleSelect: (id: string) => void;
  onGroupSelected: () => void;
  onUngroupSelected: () => void;
  onUpdate: (id: string, patch: Partial<FlagLayer>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onMoveStep: (id: string, delta: -1 | 1) => void;
  onAddDivision: () => void;
  onAddShape: (shape: ShapeLayer['shape']) => void;
  onAddShield: () => void;
  onAddPattern: () => void;
  onAddText: () => void;
  onOpenPasteSvg: () => void;
}

export function LayersPanel({
  layers,
  selectedLayerId,
  selectedLayerIds,
  onSelect,
  onToggleSelect,
  onGroupSelected,
  onUngroupSelected,
  onUpdate,
  onDelete,
  onDuplicate,
  onReorder,
  onMoveStep,
  onAddDivision,
  onAddShape,
  onAddShield,
  onAddPattern,
  onAddText,
  onOpenPasteSvg,
}: LayersPanelProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const displayLayers = [...layers].reverse();
  const hasGroupSelected = layers.some(
    (l) => selectedLayerIds.includes(l.id) && Boolean(l.groupId)
  );

  const iconForLayer = (layer: FlagLayer) => {
    switch (layer.type) {
      case 'division':
        return <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'shape':
        return <Shapes className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'charge':
        return <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
      case 'shield':
        return <Shield className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />;
      case 'pattern':
        return <Grid2x2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case 'svg':
        return <Code2 className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />;
      case 'text':
        return <Type className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Quick Add Bar */}
      <div className="p-2.5 border-b border-[#2A303E] space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Add Layer
        </div>
        <div className="grid grid-cols-6 gap-1">
          <button
            type="button"
            onClick={onAddDivision}
            title="Add Field / Division"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Field</span>
          </button>
          <button
            type="button"
            onClick={() => onAddShape('star')}
            title="Add Geometric Shape / Star"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Shapes className="w-3.5 h-3.5 text-amber-400" />
            <span>Shape</span>
          </button>
          <button
            type="button"
            onClick={onAddShield}
            title="Add Heraldic Shield"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span>Shield</span>
          </button>
          <button
            type="button"
            onClick={onAddPattern}
            title="Add Star Array or Semé Pattern"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Grid2x2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Array</span>
          </button>
          <button
            type="button"
            onClick={onAddText}
            title="Add Motto / Text"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Type className="w-3.5 h-3.5 text-purple-400" />
            <span>Text</span>
          </button>
          <button
            type="button"
            onClick={onOpenPasteSvg}
            title="Paste SVG Code"
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[9px] text-slate-200 transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>SVG</span>
          </button>
        </div>

        {(selectedLayerIds.length >= 2 || hasGroupSelected) && (
          <div className="flex items-center gap-1 pt-0.5">
            {selectedLayerIds.length >= 2 && (
              <button
                type="button"
                onClick={onGroupSelected}
                className="flex-1 py-1 px-2 rounded bg-[#E5A93C]/20 hover:bg-[#E5A93C]/30 border border-[#E5A93C]/50 text-[#E5A93C] text-[10px] font-semibold flex items-center justify-center gap-1"
              >
                <Group className="w-3 h-3" />
                <span>Group ({selectedLayerIds.length})</span>
              </button>
            )}
            {hasGroupSelected && (
              <button
                type="button"
                onClick={onUngroupSelected}
                className="flex-1 py-1 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-slate-200 text-[10px] font-medium flex items-center justify-center gap-1"
              >
                <Ungroup className="w-3 h-3" />
                <span>Ungroup</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Layer Stack */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="text-[9px] text-slate-500 px-1 pb-0.5">
          Shift+Click layers to multi-select &amp; group
        </div>
        {displayLayers.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500">
            No layers yet. Add a Field, Shield, or Paste SVG above.
          </div>
        ) : (
          displayLayers.map((layer, dispIdx) => {
            const realIndex = layers.length - 1 - dispIdx;
            const selected =
              layer.id === selectedLayerId || selectedLayerIds.includes(layer.id);

            return (
              <div
                key={layer.id}
                draggable
                onDragStart={() => setDragIdx(realIndex)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null && dragIdx !== realIndex) {
                    onReorder(dragIdx, realIndex);
                  }
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                onClick={(e) => {
                  if (e.shiftKey) onToggleSelect(layer.id);
                  else onSelect(layer.id);
                }}
                className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#38BDF8]/12 border-[#38BDF8]/50 text-slate-100'
                    : 'bg-[#1C202B]/70 border-transparent hover:border-[#2A303E] text-slate-300'
                } ${!layer.visible ? 'opacity-50' : ''}`}
              >
                {iconForLayer(layer)}
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium leading-tight">{layer.name}</div>
                  <div className="text-[10px] text-slate-500 capitalize flex items-center gap-1">
                    <span>{layer.type}</span>
                    {layer.groupId && (
                      <span className="text-[#E5A93C]">· Grp</span>
                    )}
                    {layer.type === 'svg' && layer.source?.provider === 'wikimedia' && (
                      <span className="text-[#38BDF8]">· Commons</span>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    title="Move Up"
                    onClick={() => onMoveStep(layer.id, 1)}
                    disabled={realIndex === layers.length - 1}
                    className="p-1 rounded hover:bg-[#2A303E] disabled:opacity-25 text-slate-400 hover:text-slate-100"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Move Down"
                    onClick={() => onMoveStep(layer.id, -1)}
                    disabled={realIndex === 0}
                    className="p-1 rounded hover:bg-[#2A303E] disabled:opacity-25 text-slate-400 hover:text-slate-100"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title={layer.visible ? 'Hide Layer' : 'Show Layer'}
                    onClick={() => onUpdate(layer.id, { visible: !layer.visible })}
                    className="p-1 rounded hover:bg-[#2A303E] text-slate-400 hover:text-slate-100"
                  >
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    title={layer.locked ? 'Unlock Layer' : 'Lock Layer'}
                    onClick={() => onUpdate(layer.id, { locked: !layer.locked })}
                    className="p-1 rounded hover:bg-[#2A303E] text-slate-400 hover:text-slate-100"
                  >
                    {layer.locked ? (
                      <Lock className="w-3 h-3 text-amber-400" />
                    ) : (
                      <Unlock className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Duplicate Layer"
                    onClick={() => onDuplicate(layer.id)}
                    className="p-1 rounded hover:bg-[#2A303E] text-slate-400 hover:text-slate-100 hidden group-hover:inline-flex"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Delete Layer"
                    onClick={() => onDelete(layer.id)}
                    className="p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
