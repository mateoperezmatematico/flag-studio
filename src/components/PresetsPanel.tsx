import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Loader2, Search } from 'lucide-react';
import type { DivisionKind, FlagDocument, FlagPreset, PresetCategory } from '../types/flag';
import { DIVISION_OPTIONS } from '../data/palettes';
import { FLAG_PRESETS } from '../data/presets';
import { buildDivisionSvg } from '../utils/flagGeometry';
import {
  fetchWikimediaTitlesBatch,
  getCachedWikimediaItem,
  getWikimediaFallbackThumbUrl,
  type WikimediaItem,
} from '../utils/wikimedia';
import { FlagPreviewSvg, type FlagPreviewOverlayImage } from './FlagPreviewSvg';

interface PresetsPanelProps {
  loadingPresetId?: string | null;
  onLoadPreset: (preset: FlagPreset) => void;
  onSelectDivision: (kind: DivisionKind, colors: string[]) => void;
}

const CATEGORIES: Array<{ id: 'All' | PresetCategory; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'National', label: 'Countries' },
  { id: 'Territory', label: 'Territories' },
  { id: 'Subdivision', label: 'Subdivisions' },
  { id: 'Historical', label: 'Historical' },
  { id: 'Heraldic', label: 'Heraldic' },
  { id: 'Naval', label: 'Naval' },
];

const PAGE_SIZE = 36;

export function PresetsPanel({
  loadingPresetId,
  onLoadPreset,
  onSelectDivision,
}: PresetsPanelProps) {
  const [tab, setTab] = useState<'flags' | 'divisions'>('flags');
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<'All' | PresetCategory>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [emblemThumbs, setEmblemThumbs] = useState<Record<string, WikimediaItem>>({});
  const mountedRef = useRef(true);
  const inFlightRef = useRef<Set<string>>(new Set());
  const emblemThumbsRef = useRef<Record<string, WikimediaItem>>({});
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: FLAG_PRESETS.length };
    for (const p of FLAG_PRESETS) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const availableRegions = useMemo(() => {
    if (cat === 'All') return [];
    const regions = new Set<string>();
    for (const p of FLAG_PRESETS) {
      if (p.category === cat && p.region) regions.add(p.region);
    }
    return regions.size > 1 ? ['All', ...Array.from(regions)] : [];
  }, [cat]);

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FLAG_PRESETS.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (regionFilter !== 'All' && p.region !== regionFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.region?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [search, cat, regionFilter]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [cat, regionFilter, search]);

  const visiblePresets = useMemo(
    () => filteredPresets.slice(0, visibleCount),
    [filteredPresets, visibleCount]
  );

  const hasMore = visibleCount < filteredPresets.length;

  // Incremental scroll pagination via IntersectionObserver
  useEffect(() => {
    if (tab !== 'flags' || !hasMore) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => prev + PAGE_SIZE);
        }
      },
      { rootMargin: '240px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [tab, hasMore, visibleCount]);

  // On-demand batch thumbnail fetch strictly for currently visible remote Wikimedia emblems
  useEffect(() => {
    if (tab !== 'flags') return;

    const hydrated: Record<string, WikimediaItem> = {};
    const needed: string[] = [];
    const seenNeeded = new Set<string>();

    for (const preset of visiblePresets) {
      for (const em of preset.wikimediaEmblems ?? []) {
        if (em.localUrl) continue; // Local extracted SVGs render immediately without network calls
        const title = em.fileTitle;
        if (emblemThumbsRef.current[title]) continue;

        const cached = getCachedWikimediaItem(title);
        if (cached) {
          hydrated[title] = cached;
          emblemThumbsRef.current[title] = cached;
          continue;
        }

        if (!inFlightRef.current.has(title) && !seenNeeded.has(title)) {
          seenNeeded.add(title);
          inFlightRef.current.add(title);
          needed.push(title);
        }
      }
    }

    if (Object.keys(hydrated).length > 0) {
      setEmblemThumbs((prev) => ({ ...prev, ...hydrated }));
    }

    if (needed.length === 0) return;

    const makeFallbackItem = (title: string): WikimediaItem => {
      const thumbUrl = getWikimediaFallbackThumbUrl(title, 250);
      const hiResThumbUrl = getWikimediaFallbackThumbUrl(title, 500);
      return {
        pageid: 0,
        title,
        cleanTitle: title.replace(/^File:/i, '').replace(/\.svg$/i, '').replace(/_/g, ' '),
        thumbUrl,
        hiResThumbUrl,
        svgUrl: hiResThumbUrl,
        pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
        width: 200,
        height: 200,
        size: 0,
        author: 'Wikimedia Commons Contributor',
        license: 'CC / Public Domain',
      };
    };

    fetchWikimediaTitlesBatch(needed)
      .then((map) => {
        const next: Record<string, WikimediaItem> = {};
        for (const title of needed) {
          next[title] = map[title] ?? makeFallbackItem(title);
        }
        Object.assign(emblemThumbsRef.current, next);
        if (mountedRef.current) {
          setEmblemThumbs((prev) => ({ ...prev, ...next }));
        }
      })
      .catch(() => {
        const fallback: Record<string, WikimediaItem> = {};
        for (const title of needed) {
          fallback[title] = makeFallbackItem(title);
        }
        Object.assign(emblemThumbsRef.current, fallback);
        if (mountedRef.current) {
          setEmblemThumbs((prev) => ({ ...prev, ...fallback }));
        }
      })
      .finally(() => {
        for (const title of needed) {
          inFlightRef.current.delete(title);
        }
      });
  }, [tab, visiblePresets]);

  const handleSelectCategory = (nextCat: 'All' | PresetCategory) => {
    setCat(nextCat);
    setRegionFilter('All');
  };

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
          Flags ({FLAG_PRESETS.length})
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
                placeholder="Search 600+ flags (Portugal, Texas, Rome...)"
                className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
            </div>

            {/* Category pills with live counts */}
            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCategory(c.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                    cat === c.id
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                      : 'bg-[#1C202B] text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {c.label}
                  <span className="ml-1 opacity-65">{categoryCounts[c.id] ?? 0}</span>
                </button>
              ))}
            </div>

            {/* Sub-region / country filter row */}
            {availableRegions.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1 border-t border-[#2A303E]/70">
                {availableRegions.map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegionFilter(reg)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-medium transition-colors ${
                      regionFilter === reg
                        ? 'bg-[#E5A93C]/20 text-[#E5A93C] border border-[#E5A93C]/40'
                        : 'bg-[#0D0F14] text-slate-400 hover:text-slate-200 border border-[#2A303E]'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredPresets.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No flags match &ldquo;{search}&rdquo;.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 content-start">
                  {visiblePresets.map((preset) => {
                    const emblems = preset.wikimediaEmblems ?? [];
                    const isHybrid = emblems.length > 0;
                    const isLoading = loadingPresetId === preset.id;

                    const overlayImages: FlagPreviewOverlayImage[] = [];
                    let hasPendingRemote = false;
                    for (const emblem of emblems) {
                      if (emblem.localUrl) {
                        overlayImages.push({
                          href: emblem.localUrl,
                          x: emblem.x,
                          y: emblem.y,
                          width: emblem.width,
                          height: emblem.height,
                        });
                        continue;
                      }
                      const item = emblemThumbs[emblem.fileTitle];
                      if (item?.thumbUrl) {
                        overlayImages.push({
                          href: item.thumbUrl,
                          x: emblem.x,
                          y: emblem.y,
                          width: emblem.width,
                          height: emblem.height,
                        });
                      } else {
                        hasPendingRemote = true;
                      }
                    }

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
                        className={`group relative text-left bg-[#1C202B] hover:bg-[#242937] border rounded-lg p-1.5 transition-all ${
                          isLoading
                            ? 'border-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                            : 'border-[#2A303E] hover:border-[#E5A93C]/60'
                        }`}
                      >
                        <div className="relative aspect-[3/2] w-full rounded overflow-hidden studio-checkerboard-sm flex items-center justify-center p-0.5">
                          <FlagPreviewSvg
                            doc={previewDoc}
                            className="w-full h-full drop-shadow"
                            overlayImages={overlayImages.length > 0 ? overlayImages : undefined}
                          />
                          {isHybrid && (
                            <span
                              title="Native editable divisions + Wikimedia Commons SVG emblem"
                              className="absolute top-1 right-1 inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-[#0D0F14]/85 border border-[#38BDF8]/50 text-[8px] font-semibold text-[#38BDF8] leading-none"
                            >
                              {hasPendingRemote ? (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                              ) : (
                                <Globe className="w-2 h-2" />
                              )}
                              Wiki
                            </span>
                          )}
                          {isLoading && (
                            <div className="absolute inset-0 bg-[#0D0F14]/55 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 text-[#38BDF8] animate-spin" />
                            </div>
                          )}
                        </div>
                        <div className="mt-1.5 px-0.5">
                          <div className="text-[11px] font-semibold text-slate-100 truncate group-hover:text-[#E5A93C]">
                            {preset.name}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate">
                            {preset.document.ratioW}:{preset.document.ratioH} · {preset.region || preset.category}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {hasMore && (
                  <div ref={sentinelRef} className="pt-1 pb-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="w-full py-1.5 rounded bg-[#1C202B] hover:bg-[#252A38] border border-[#2A303E] text-[11px] font-medium text-slate-300 transition-colors"
                    >
                      Show more ({filteredPresets.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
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
