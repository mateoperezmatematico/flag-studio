import { useCallback, useEffect, useRef, useState } from 'react';
import type { FlagLayer, FlagPreset, GuideStyle, SvgLayer } from './types/flag';
import { useFlagStore } from './store/useFlagStore';
import { isPositionedLayer } from './utils/flagGeometry';
import {
  buildWikimediaFilePathFallbackSvg,
  fetchWikimediaByTitle,
  fetchWikimediaSvgSource,
} from './utils/wikimedia';
import { TopBar } from './components/TopBar';
import { LeftSidebar, type LeftTab } from './components/LeftSidebar';
import { FlagCanvas } from './components/FlagCanvas';
import { RightInspector } from './components/RightInspector';
import { PasteSvgModal } from './components/PasteSvgModal';
import { WavePreviewModal } from './components/WavePreviewModal';
import { ExportModal } from './components/ExportModal';

interface ToastState {
  message: string;
  kind: 'info' | 'error';
}

export default function App() {
  const store = useFlagStore();
  const [leftTab, setLeftTab] = useState<LeftTab>('presets');
  const [guideStyle, setGuideStyle] = useState<GuideStyle>('none');
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pasteModalMode, setPasteModalMode] = useState<'layer' | 'mask'>('layer');
  const [editingSvgLayerId, setEditingSvgLayerId] = useState<string | null>(null);
  const [waveOpen, setWaveOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const presetReqIdRef = useRef(0);

  const notify = useCallback((message: string, kind: 'info' | 'error' = 'info') => {
    setToast({ message, kind });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const cycleGuides = useCallback(() => {
    setGuideStyle((prev) => {
      const order: GuideStyle[] = ['none', 'halves', 'thirds', 'vexillology'];
      return order[(order.indexOf(prev) + 1) % order.length];
    });
  }, []);

  const handleLoadPreset = useCallback(
    async (preset: FlagPreset) => {
      const reqId = ++presetReqIdRef.current;
      store.loadPreset(preset);
      const emblems = preset.wikimediaEmblems ?? [];
      if (emblems.length === 0) {
        setLoadingPresetId(null);
        notify(`Loaded "${preset.name}" preset.`);
        return;
      }

      setLoadingPresetId(preset.id);
      const allLocal = emblems.every((e) => Boolean(e.localUrl));
      if (!allLocal) {
        notify(`Loaded "${preset.name}" — fetching Wikimedia emblem...`);
      }
      try {
        let loadedCount = 0;
        let fallbackCount = 0;
        for (const emblem of emblems) {
          if (emblem.localUrl) {
            const localRes = await fetch(emblem.localUrl);
            if (presetReqIdRef.current !== reqId) return;
            if (!localRes.ok) {
              console.warn(`Failed to fetch local emblem ${emblem.localUrl}: HTTP ${localRes.status}`);
              continue;
            }
            const rawSvg = await localRes.text();
            if (presetReqIdRef.current !== reqId) return;
            const pageUrl = `https://commons.wikimedia.org/wiki/${encodeURIComponent(emblem.fileTitle)}`;
            const res = store.replaceLayerWithSvg(
              emblem.placeholderLayerId ?? '',
              rawSvg,
              emblem.name,
              {
                x: emblem.x,
                y: emblem.y,
                width: emblem.width,
                height: emblem.height,
              },
              {
                provider: 'wikimedia',
                title: emblem.fileTitle.replace(/^File:/i, '').replace(/\.svg$/i, '').replace(/_/g, ' '),
                pageUrl,
                author: 'Wikimedia Commons Contributor (background extracted)',
                license: 'Public Domain / CC',
              }
            );
            if (res.ok) loadedCount++;
            else console.warn(`Failed to parse local emblem ${emblem.localUrl}:`, res.error);
            continue;
          }

          let item = null;
          try {
            item = await fetchWikimediaByTitle(emblem.fileTitle);
          } catch (err) {
            console.warn(`Wikimedia API error for ${emblem.fileTitle}:`, err);
          }
          if (presetReqIdRef.current !== reqId) return;

          if (!item) {
            // Fall back directly to Wikimedia Special:FilePath so rate-limited API requests still load
            const fallbackSvg = buildWikimediaFilePathFallbackSvg(emblem.fileTitle);
            const res = store.replaceLayerWithSvg(
              emblem.placeholderLayerId ?? '',
              fallbackSvg,
              emblem.name,
              {
                x: emblem.x,
                y: emblem.y,
                width: emblem.width,
                height: emblem.height,
              },
              {
                provider: 'wikimedia',
                title: emblem.fileTitle.replace(/^File:/i, '').replace(/\.svg$/i, '').replace(/_/g, ' '),
                pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(emblem.fileTitle)}`,
                author: 'Wikimedia Commons Contributor',
                license: 'CC / Public Domain',
              }
            );
            if (res.ok) {
              loadedCount++;
              fallbackCount++;
            } else {
              console.warn(`Fallback failed for ${emblem.fileTitle}:`, res.error);
            }
            continue;
          }

          const { rawSvg, isEmbeddedFallback } = await fetchWikimediaSvgSource(item);
          if (presetReqIdRef.current !== reqId) return;
          if (isEmbeddedFallback) fallbackCount++;
          const res = store.replaceLayerWithSvg(
            emblem.placeholderLayerId ?? '',
            rawSvg,
            emblem.name,
            {
              x: emblem.x,
              y: emblem.y,
              width: emblem.width,
              height: emblem.height,
            },
            {
              provider: 'wikimedia',
              title: item.cleanTitle,
              pageUrl: item.pageUrl,
              author: item.author,
              license: item.license,
              fallbackUrl: item.hiResThumbUrl || item.thumbUrl,
            }
          );
          if (res.ok) loadedCount++;
          else console.warn(`Failed to parse Wikimedia SVG ${emblem.fileTitle}:`, res.error);
        }
        if (presetReqIdRef.current !== reqId) return;
        if (loadedCount > 0) {
          notify(
            fallbackCount > 0
              ? `Loaded "${preset.name}" with Wikimedia emblem (hi-res preview fallback).`
              : `Loaded "${preset.name}" with editable Wikimedia emblem!`
          );
        } else {
          notify(`Loaded "${preset.name}" (emblem unavailable right now).`);
        }
      } catch {
        if (presetReqIdRef.current === reqId) {
          notify(`Loaded "${preset.name}" (offline — native layers only).`);
        }
      } finally {
        if (presetReqIdRef.current === reqId) {
          setLoadingPresetId(null);
        }
      }
    },
    [store, notify]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (inInput) return;

      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        store.redo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd' && store.selectedLayerId) {
        e.preventDefault();
        store.duplicateLayer(store.selectedLayerId);
        return;
      }
      if (mod && e.key.toLowerCase() === 'c' && store.selectedLayerId) {
        e.preventDefault();
        store.copyLayer(store.selectedLayerId);
        notify('Copied layer to studio clipboard.');
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && store.selectedLayerId) {
        e.preventDefault();
        store.deleteLayer(store.selectedLayerId);
        return;
      }
      if (e.key.toLowerCase() === 'g' && !mod) {
        cycleGuides();
        return;
      }

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) &&
        store.selectedLayer &&
        isPositionedLayer(store.selectedLayer) &&
        !store.selectedLayer.locked
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 0.025 : 0.005;
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;
        if (store.selectedLayerIds.length > 1) {
          store.moveLayersDelta(store.selectedLayerIds, dx, dy);
        } else {
          store.updateLayer(store.selectedLayer.id, {
            x: Number((store.selectedLayer.x + dx).toFixed(4)),
            y: Number((store.selectedLayer.y + dy).toFixed(4)),
          });
        }
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;

      const text = e.clipboardData?.getData('text/plain')?.trim() ?? '';
      if (text && (text.includes('<svg') || text.includes('<path') || text.includes('<polygon'))) {
        e.preventDefault();
        const res = store.addSvgLayer(text, 'Pasted SVG', { provider: 'paste', title: 'Clipboard SVG' });
        if (res.ok) notify('Pasted SVG from clipboard as a new layer!');
        else notify(res.error, 'error');
      } else if (store.hasCopiedLayer) {
        e.preventDefault();
        store.pasteInternalLayer();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [store, cycleGuides, notify]);

  const editingSvgLayer: SvgLayer | null =
    editingSvgLayerId
      ? ((store.doc.layers.find((l) => l.id === editingSvgLayerId && l.type === 'svg') as SvgLayer) ??
        null)
      : null;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0D0F14] text-[#F1F5F9] overflow-hidden">
      <TopBar
        doc={store.doc}
        customRatios={store.customRatios}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        guideStyle={guideStyle}
        onUndo={store.undo}
        onRedo={store.redo}
        onUpdateMeta={store.updateDocMeta}
        onAddCustomRatio={(w, h, note) => {
          const ok = store.addCustomRatio(w, h, note);
          if (ok) notify(`Saved custom ratio ${w}:${h}.`);
          return ok;
        }}
        onDeleteCustomRatio={store.deleteCustomRatio}
        onCycleGuides={cycleGuides}
        onOpenPasteSvg={() => {
          setEditingSvgLayerId(null);
          setPasteModalMode('layer');
          setPasteModalOpen(true);
        }}
        onOpenMaskModal={() => {
          setEditingSvgLayerId(null);
          setPasteModalMode('mask');
          setPasteModalOpen(true);
        }}
        onOpenWavePreview={() => setWaveOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onResetBlank={store.resetBlankFlag}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSidebar
          activeTab={leftTab}
          onChangeTab={setLeftTab}
          doc={store.doc}
          selectedLayerId={store.selectedLayerId}
          selectedLayerIds={store.selectedLayerIds}
          savedProjects={store.savedProjects}
          onSelectLayer={store.selectLayer}
          onToggleSelectLayer={store.toggleSelectLayer}
          onGroupSelected={() => {
            store.groupSelectedLayers();
            notify(`Grouped ${store.selectedLayerIds.length} layers.`);
          }}
          onUngroupSelected={() => {
            store.ungroupSelectedLayers();
            notify('Ungrouped layers.');
          }}
          onUpdateLayer={store.updateLayer}
          onDeleteLayer={store.deleteLayer}
          onDuplicateLayer={store.duplicateLayer}
          onReorderLayers={store.reorderLayers}
          onMoveLayerStep={store.moveLayerStep}
          onAddDivision={() => store.addDivisionLayer()}
          onSetBaseDivision={store.setBaseDivision}
          onAddShape={store.addShapeLayer}
          onAddShield={store.addShieldLayer}
          onAddPattern={() => store.addPatternLayer('star-circle')}
          onAddCharge={store.addChargeLayer}
          onAddText={() => store.addTextLayer()}
          onOpenPasteSvg={() => {
            setEditingSvgLayerId(null);
            setPasteModalMode('layer');
            setPasteModalOpen(true);
          }}
          loadingPresetId={loadingPresetId}
          onLoadPreset={handleLoadPreset}
          onLoadBaseFlag={(rawSvg, name, source) => store.loadWikimediaFlagAsBase(rawSvg, name, source)}
          onImportSvg={(rawSvg, name, source) => store.addSvgLayer(rawSvg, name, source)}
          onUseSvgAsMask={(rawSvg, name, source) => store.setCustomMask(rawSvg, name, source)}
          onSaveProject={store.saveProject}
          onLoadProject={(doc) => {
            store.loadDocument(doc);
            notify(`Loaded "${doc.name}".`);
          }}
          onDeleteProject={store.deleteSavedProject}
          onNotify={notify}
        />

        <FlagCanvas
          doc={store.doc}
          selectedLayer={store.selectedLayer}
          selectedLayerIds={store.selectedLayerIds}
          guideStyle={guideStyle}
          onSelectLayer={store.selectLayer}
          onToggleSelectLayer={store.toggleSelectLayer}
          onUpdateLayer={store.updateLayer}
          onCommitSnapshot={store.commitSnapshot}
          onAlignLayer={store.alignLayer}
          onMoveStep={store.moveLayerStep}
          onDuplicate={store.duplicateLayer}
          onDelete={store.deleteLayer}
          onOpenEditSvg={(id) => {
            setEditingSvgLayerId(id);
            setPasteModalMode('layer');
            setPasteModalOpen(true);
          }}
          onDropSvgFile={(svgText, fileName) => {
            const res = store.addSvgLayer(svgText, fileName, {
              provider: 'file',
              title: fileName,
            });
            if (res.ok) notify(`Imported "${fileName}.svg" as a layer!`);
            else notify(res.error, 'error');
          }}
        />

        <RightInspector
          doc={store.doc}
          customRatios={store.customRatios}
          selectedLayer={store.selectedLayer}
          guideStyle={guideStyle}
          onUpdateDocMeta={store.updateDocMeta}
          onUpdateCustomMask={store.updateCustomMask}
          onMatchRatioToMask={() => {
            store.matchRatioToMask();
            notify('Matched flag aspect ratio to custom SVG mask.');
          }}
          onOpenMaskModal={() => {
            setEditingSvgLayerId(null);
            setPasteModalMode('mask');
            setPasteModalOpen(true);
          }}
          onPromoteSvgToMask={(layerId) => {
            const res = store.promoteSvgLayerToMask(layerId);
            if (res.ok) notify(`Applied "${res.customMask.name}" as flag mask!`);
            else notify(res.error, 'error');
          }}
          onAddCustomRatio={(w, h, note) => {
            const ok = store.addCustomRatio(w, h, note);
            if (ok) notify(`Saved custom ratio ${w}:${h}.`);
            return ok;
          }}
          onDeleteCustomRatio={store.deleteCustomRatio}
          onUpdateLayer={(id, patch) => store.updateLayer(id, patch as Partial<FlagLayer>)}
          onAlignLayer={store.alignLayer}
          onSetGuideStyle={setGuideStyle}
          onOpenEditSvgModal={(id) => {
            setEditingSvgLayerId(id);
            setPasteModalMode('layer');
            setPasteModalOpen(true);
          }}
        />
      </div>

      {/* Modals */}
      {pasteModalOpen && (
        <PasteSvgModal
          mode={pasteModalMode}
          editingLayer={editingSvgLayer}
          initialMask={store.doc.customMask}
          onClose={() => {
            setPasteModalOpen(false);
            setEditingSvgLayerId(null);
            setPasteModalMode('layer');
          }}
          onAddSvgLayer={(raw, name, source, vb) => {
            const res = store.addSvgLayer(raw, name, source, vb);
            if (res.ok) notify(`Added "${name}" SVG layer.`);
            return res;
          }}
          onImportAsProject={(raw, name, vb) => {
            const res = store.importSvgAsFlagProject(raw, name, vb);
            if (res.ok) notify(`Imported "${name}" as flag canvas.`);
            return res;
          }}
          onUseAsMask={(raw, name, source, vb) => {
            const res = store.setCustomMask(raw, name, source, vb);
            if (res.ok) notify(`Applied "${name}" as flag shape mask!`);
            return res;
          }}
          onUpdateExistingLayer={(id, patch) => {
            store.updateLayer(id, patch);
            notify('Updated SVG layer markup.');
          }}
        />
      )}

      {waveOpen && <WavePreviewModal doc={store.doc} onClose={() => setWaveOpen(false)} />}

      {exportOpen && <ExportModal doc={store.doc} onClose={() => setExportOpen(false)} />}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg shadow-xl text-xs font-medium border transition-all ${
            toast.kind === 'error'
              ? 'bg-red-950/95 border-red-500/60 text-red-200'
              : 'bg-[#1C202B]/95 border-[#E5A93C]/60 text-slate-100'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
