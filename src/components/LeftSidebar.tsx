import { FolderHeart, Globe, Layers, LayoutGrid, Shield } from 'lucide-react';
import type {
  DivisionKind,
  FlagDocument,
  FlagLayer,
  FlagPreset,
  ShapeLayer,
  ShieldLayer,
  SvgSourceMeta,
} from '../types/flag';
import { LayersPanel } from './LayersPanel';
import { PresetsPanel } from './PresetsPanel';
import { HeraldryPanel } from './HeraldryPanel';
import { WikimediaPanel } from './WikimediaPanel';
import { ProjectsPanel } from './ProjectsPanel';

export type LeftTab = 'layers' | 'presets' | 'heraldry' | 'wikimedia' | 'projects';

interface LeftSidebarProps {
  activeTab: LeftTab;
  onChangeTab: (tab: LeftTab) => void;
  doc: FlagDocument;
  selectedLayerId: string | null;
  selectedLayerIds: string[];
  savedProjects: FlagDocument[];
  onSelectLayer: (id: string) => void;
  onToggleSelectLayer: (id: string) => void;
  onGroupSelected: () => void;
  onUngroupSelected: () => void;
  onUpdateLayer: (id: string, patch: Partial<FlagLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onReorderLayers: (fromIndex: number, toIndex: number) => void;
  onMoveLayerStep: (id: string, delta: -1 | 1) => void;
  onAddDivision: () => void;
  onSetBaseDivision: (kind: DivisionKind, colors: string[]) => void;
  onAddShape: (shape: ShapeLayer['shape']) => void;
  onAddShield: (opts?: Partial<ShieldLayer>) => void;
  onAddPattern: () => void;
  onAddCharge: (chargeId: string, name: string, fill?: string) => void;
  onAddText: () => void;
  onOpenPasteSvg: () => void;
  loadingPresetId?: string | null;
  onLoadPreset: (preset: FlagPreset) => void;
  onLoadBaseFlag: (rawSvg: string, name: string, source: SvgSourceMeta) => { ok: boolean; error?: string };
  onImportSvg: (rawSvg: string, name: string, source: SvgSourceMeta) => { ok: boolean; error?: string };
  onUseSvgAsMask: (rawSvg: string, name: string, source: SvgSourceMeta) => { ok: boolean; error?: string };
  onSaveProject: () => void;
  onLoadProject: (doc: FlagDocument) => void;
  onDeleteProject: (id: string) => void;
  onNotify: (msg: string, kind?: 'info' | 'error') => void;
}

const RAIL_ITEMS: { id: LeftTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'presets', label: 'Presets', icon: LayoutGrid },
  { id: 'heraldry', label: 'Heraldry', icon: Shield },
  { id: 'wikimedia', label: 'Commons', icon: Globe },
  { id: 'projects', label: 'Saved', icon: FolderHeart },
];

export function LeftSidebar(props: LeftSidebarProps) {
  const { activeTab, onChangeTab } = props;

  return (
    <aside className="flex h-full bg-[#151821] border-r border-[#2A303E] shrink-0 select-none">
      {/* Icon Rail */}
      <nav className="w-14 bg-[#10131A] border-r border-[#2A303E] flex flex-col items-center py-2 gap-1.5">
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`w-11 py-2 rounded-lg flex flex-col items-center gap-1 transition-colors ${
                active
                  ? 'bg-[#E5A93C]/15 text-[#E5A93C] border border-[#E5A93C]/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-[#1C202B] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Panel Drawer */}
      <div className="w-72 flex flex-col h-full overflow-hidden">
        {activeTab === 'layers' && (
          <LayersPanel
            layers={props.doc.layers}
            selectedLayerId={props.selectedLayerId}
            selectedLayerIds={props.selectedLayerIds}
            onSelect={props.onSelectLayer}
            onToggleSelect={props.onToggleSelectLayer}
            onGroupSelected={props.onGroupSelected}
            onUngroupSelected={props.onUngroupSelected}
            onUpdate={props.onUpdateLayer}
            onDelete={props.onDeleteLayer}
            onDuplicate={props.onDuplicateLayer}
            onReorder={props.onReorderLayers}
            onMoveStep={props.onMoveLayerStep}
            onAddDivision={props.onAddDivision}
            onAddShape={props.onAddShape}
            onAddShield={() => props.onAddShield()}
            onAddPattern={props.onAddPattern}
            onAddText={props.onAddText}
            onOpenPasteSvg={props.onOpenPasteSvg}
          />
        )}

        {activeTab === 'presets' && (
          <PresetsPanel
            loadingPresetId={props.loadingPresetId}
            onLoadPreset={props.onLoadPreset}
            onSelectDivision={props.onSetBaseDivision}
          />
        )}

        {activeTab === 'heraldry' && (
          <HeraldryPanel
            onAddShield={(opts) => props.onAddShield(opts)}
            onAddCharge={props.onAddCharge}
          />
        )}

        {activeTab === 'wikimedia' && (
          <WikimediaPanel
            onLoadBaseFlag={props.onLoadBaseFlag}
            onImportSvg={props.onImportSvg}
            onUseSvgAsMask={props.onUseSvgAsMask}
            onNotify={props.onNotify}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsPanel
            currentDoc={props.doc}
            savedProjects={props.savedProjects}
            onSaveCurrent={props.onSaveProject}
            onLoadProject={props.onLoadProject}
            onDeleteProject={props.onDeleteProject}
            onNotify={props.onNotify}
          />
        )}
      </div>
    </aside>
  );
}
