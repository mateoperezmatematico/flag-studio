import { useRef } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload } from 'lucide-react';
import type { FlagDocument } from '../types/flag';
import { downloadTextFile } from '../utils/exportFlag';
import { FlagPreviewSvg } from './FlagPreviewSvg';

interface ProjectsPanelProps {
  currentDoc: FlagDocument;
  savedProjects: FlagDocument[];
  onSaveCurrent: () => void;
  onLoadProject: (doc: FlagDocument) => void;
  onDeleteProject: (id: string) => void;
  onNotify: (msg: string, kind?: 'info' | 'error') => void;
}

export function ProjectsPanel({
  currentDoc,
  savedProjects,
  onSaveCurrent,
  onLoadProject,
  onDeleteProject,
  onNotify,
}: ProjectsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const slug = currentDoc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'flag';
    downloadTextFile(
      `${slug}.flag.json`,
      JSON.stringify(currentDoc, null, 2),
      'application/json'
    );
    onNotify('Exported .flag.json project file.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FlagDocument;
      if (!parsed || !Array.isArray(parsed.layers) || !parsed.ratioW || !parsed.ratioH) {
        onNotify('Invalid .flag.json project file.', 'error');
        return;
      }
      onLoadProject(parsed);
      onNotify(`Loaded "${parsed.name}"!`);
    } catch {
      onNotify('Failed to parse project JSON.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-2.5 border-b border-[#2A303E] space-y-2">
        <button
          type="button"
          onClick={() => {
            onSaveCurrent();
            onNotify(`Saved "${currentDoc.name}" to browser storage.`);
          }}
          className="w-full py-2 rounded-md bg-[#E5A93C] hover:bg-[#F0B94D] text-[#0D0F14] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Current Flag</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="py-1.5 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Save .json</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-1.5 px-2 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] text-slate-200 flex items-center justify-center gap-1"
          >
            <Upload className="w-3 h-3" />
            <span>Open .json</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.flag.json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Saved in Browser ({savedProjects.length})
        </div>

        {savedProjects.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No saved flags yet. Click Save Current Flag above to store your designs locally.
          </div>
        ) : (
          savedProjects.map((proj) => (
            <div
              key={proj.id}
              className="bg-[#1C202B] border border-[#2A303E] rounded-lg p-2 flex items-center gap-2.5"
            >
              <div className="w-16 aspect-[3/2] rounded overflow-hidden studio-checkerboard-sm shrink-0">
                <FlagPreviewSvg doc={proj} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-slate-100 truncate">{proj.name}</div>
                <div className="text-[10px] text-slate-400">
                  {proj.layers.length} layers · {proj.ratioW}:{proj.ratioH}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onLoadProject(proj)}
                  title="Load Flag"
                  className="p-1.5 rounded bg-[#252A38] hover:bg-[#38BDF8] hover:text-[#0D0F14] text-slate-200 transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProject(proj.id)}
                  title="Delete Saved Flag"
                  className="p-1.5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
