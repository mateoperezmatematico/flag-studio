import { useEffect, useState } from 'react';
import { ExternalLink, Flag, Globe, Loader2, Map as MapIcon, Plus, Search } from 'lucide-react';
import {
  QUICK_MAP_CHIPS,
  WIKIMEDIA_CATEGORIES,
  WIKIMEDIA_GROUPS,
  fetchWikimediaCurated,
  fetchWikimediaSvgSource,
  searchWikimediaSvgs,
  type WikimediaGroupId,
  type WikimediaItem,
} from '../utils/wikimedia';
import type { SvgSourceMeta } from '../types/flag';

interface WikimediaPanelProps {
  onLoadBaseFlag: (
    rawSvg: string,
    name: string,
    source: SvgSourceMeta
  ) => { ok: boolean; error?: string };
  onImportSvg: (
    rawSvg: string,
    name: string,
    source: SvgSourceMeta
  ) => { ok: boolean; error?: string };
  onUseSvgAsMask: (
    rawSvg: string,
    name: string,
    source: SvgSourceMeta
  ) => { ok: boolean; error?: string };
  onNotify: (msg: string, kind?: 'info' | 'error') => void;
}

export function WikimediaPanel({
  onLoadBaseFlag,
  onImportSvg,
  onUseSvgAsMask,
  onNotify,
}: WikimediaPanelProps) {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<WikimediaGroupId>('national');
  const [activeCat, setActiveCat] = useState('nat-europe');
  const [items, setItems] = useState<WikimediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<number | null>(null);

  const groupCategories = WIKIMEDIA_CATEGORIES.filter((c) => c.group === activeGroup);

  useEffect(() => {
    if (!groupCategories.some((c) => c.id === activeCat) && groupCategories[0]) {
      setActiveCat(groupCategories[0].id);
    }
  }, [activeGroup, activeCat, groupCategories]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchWikimediaCurated(activeCat)
      .then((res) => {
        if (!cancelled) setItems(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to reach Wikimedia Commons.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCat]);

  const runSearch = async (term: string) => {
    const q = term.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await searchWikimediaSvgs(q);
      setItems(res);
      if (res.length === 0) {
        setError(`No SVG files found on Wikimedia Commons for "${q}".`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  const handleItemAction = async (item: WikimediaItem, action: 'flag' | 'layer' | 'mask') => {
    setImportingId(item.pageid);
    try {
      const { rawSvg, isEmbeddedFallback } = await fetchWikimediaSvgSource(item);
      const meta: SvgSourceMeta = {
        provider: 'wikimedia',
        title: item.cleanTitle,
        pageUrl: item.pageUrl,
        author: item.author,
        license: item.license,
        fallbackUrl: isEmbeddedFallback ? item.thumbUrl : undefined,
      };
      const res =
        action === 'flag'
          ? onLoadBaseFlag(rawSvg, item.cleanTitle, meta)
          : action === 'mask'
            ? onUseSvgAsMask(rawSvg, item.cleanTitle, meta)
            : onImportSvg(rawSvg, item.cleanTitle, meta);

      if (!res.ok) {
        onNotify(res.error || 'Could not parse Wikimedia SVG.', 'error');
      } else if (action === 'flag') {
        onNotify(`Loaded "${item.cleanTitle}" as base flag with official ratio!`);
      } else if (action === 'mask') {
        onNotify(`Applied "${item.cleanTitle}" as flag mask!`);
      } else {
        onNotify(
          isEmbeddedFallback
            ? `Imported "${item.cleanTitle}" (raster-backed due to large vector complexity).`
            : `Imported "${item.cleanTitle}" as an editable SVG layer!`
        );
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to fetch SVG from Commons.', 'error');
    } finally {
      setImportingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-2.5 border-b border-[#2A303E] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
            <Globe className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Wikimedia Flag &amp; Map Atlas</span>
          </div>
          <span className="text-[10px] text-slate-500">Live SVG</span>
        </div>

        {/* Atlas Group Tabs */}
        <div className="grid grid-cols-5 gap-0.5 bg-[#0D0F14] p-0.5 rounded-md border border-[#2A303E]">
          {WIKIMEDIA_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setQuery('');
                setActiveGroup(g.id);
              }}
              className={`py-1 rounded text-[9px] font-semibold transition-colors ${
                activeGroup === g.id
                  ? 'bg-[#E5A93C] text-[#0D0F14]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-1">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeGroup === 'maps'
                  ? 'Search country/state map...'
                  : 'Search flags, coats, blasons...'
              }
              className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#38BDF8] rounded pl-8 pr-2 py-1.5 text-xs text-slate-100 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-2.5 py-1.5 rounded bg-[#38BDF8] hover:bg-[#52C8FA] disabled:opacity-40 text-[#0D0F14] text-xs font-semibold transition-colors"
          >
            Go
          </button>
        </form>

        {/* Sub-category chips */}
        <div className="flex flex-wrap gap-1">
          {groupCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCat(cat.id);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                activeCat === cat.id && !query.trim()
                  ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'bg-[#1C202B] text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Quick Country Map Chips */}
        {activeGroup === 'maps' && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {QUICK_MAP_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setQuery(chip.label);
                  void runSearch(chip.query);
                }}
                className="px-1.5 py-0.5 rounded bg-[#0D0F14] hover:bg-[#1C202B] border border-[#2A303E] text-[9px] text-slate-300"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 gap-2 text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin text-[#38BDF8]" />
            <span>Loading Wikimedia Commons SVGs...</span>
          </div>
        ) : error ? (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300 space-y-2">
            <div>{error}</div>
            <button
              type="button"
              onClick={() => setActiveCat((c) => c)}
              className="px-2.5 py-1 rounded bg-[#1C202B] text-slate-200 border border-[#2A303E] text-[11px]"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {items.map((item) => {
              const isImporting = importingId === item.pageid;
              return (
                <div
                  key={item.pageid}
                  className="group bg-[#1C202B] border border-[#2A303E] hover:border-[#38BDF8]/60 rounded-lg p-1.5 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="aspect-square w-full rounded studio-checkerboard-sm flex items-center justify-center p-2 overflow-hidden relative">
                      <img
                        src={item.thumbUrl}
                        alt={item.cleanTitle}
                        loading="lazy"
                        className="max-w-full max-h-full object-contain drop-shadow"
                      />
                      <a
                        href={item.pageUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Wikimedia Commons file page"
                        className="absolute top-1 right-1 p-1 rounded bg-[#0D0F14]/80 text-slate-300 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div
                      className="mt-1.5 text-[11px] font-medium text-slate-200 line-clamp-2 leading-snug"
                      title={item.cleanTitle}
                    >
                      {item.cleanTitle}
                    </div>
                    <div className="text-[9px] text-slate-500 truncate mt-0.5">
                      {item.license}
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-0.5">
                    <button
                      type="button"
                      disabled={isImporting}
                      title="Load as base flag (sets official aspect ratio & keeps active mask)"
                      onClick={() => handleItemAction(item, 'flag')}
                      className="py-1 rounded bg-[#252A38] hover:bg-emerald-500 hover:text-[#0D0F14] text-emerald-300 text-[9px] font-semibold flex items-center justify-center gap-0.5 transition-colors disabled:opacity-50"
                    >
                      {isImporting ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Flag className="w-2.5 h-2.5" />}
                      <span>Flag</span>
                    </button>
                    <button
                      type="button"
                      disabled={isImporting}
                      title="Add as overlay SVG layer"
                      onClick={() => handleItemAction(item, 'layer')}
                      className="py-1 rounded bg-[#252A38] hover:bg-[#38BDF8] hover:text-[#0D0F14] text-slate-200 text-[9px] font-semibold flex items-center justify-center gap-0.5 transition-colors disabled:opacity-50"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>Layer</span>
                    </button>
                    <button
                      type="button"
                      disabled={isImporting}
                      title="Use as flag shape / map mask"
                      onClick={() => handleItemAction(item, 'mask')}
                      className="py-1 rounded bg-[#252A38] hover:bg-[#E5A93C] hover:text-[#0D0F14] text-[#E5A93C] text-[9px] font-semibold flex items-center justify-center gap-0.5 transition-colors disabled:opacity-50"
                    >
                      <MapIcon className="w-2.5 h-2.5" />
                      <span>Mask</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
