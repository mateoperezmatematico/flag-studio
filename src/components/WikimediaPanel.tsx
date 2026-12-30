import { useEffect, useState } from 'react';
import { ExternalLink, Globe, Loader2, Map as MapIcon, Plus, Search } from 'lucide-react';
import {
  WIKIMEDIA_CATEGORIES,
  fetchWikimediaCurated,
  fetchWikimediaSvgSource,
  searchWikimediaSvgs,
  type WikimediaItem,
} from '../utils/wikimedia';
import type { SvgSourceMeta } from '../types/flag';

interface WikimediaPanelProps {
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

export function WikimediaPanel({ onImportSvg, onUseSvgAsMask, onNotify }: WikimediaPanelProps) {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState(WIKIMEDIA_CATEGORIES[1].id); // Coats of Arms default
  const [items, setItems] = useState<WikimediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<number | null>(null);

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

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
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

  const handleAddItem = async (item: WikimediaItem, asMask = false) => {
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
      const res = asMask
        ? onUseSvgAsMask(rawSvg, item.cleanTitle, meta)
        : onImportSvg(rawSvg, item.cleanTitle, meta);
      if (!res.ok) {
        onNotify(res.error || 'Could not parse Wikimedia SVG.', 'error');
      } else if (asMask) {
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
            <span>Wikimedia Commons SVGs</span>
          </div>
          <span className="text-[10px] text-slate-500">Live API</span>
        </div>

        <form onSubmit={handleSearch} className="flex gap-1">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search flags, shields, blasons..."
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

        <div className="flex flex-wrap gap-1">
          {WIKIMEDIA_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCat(cat.id);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                activeCat === cat.id && !query.trim()
                  ? 'bg-[#E5A93C]/20 text-[#E5A93C] border border-[#E5A93C]/50'
                  : 'bg-[#1C202B] text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 gap-2 text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin text-[#38BDF8]" />
            <span>Loading SVG emblems from Wikimedia Commons...</span>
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

                  <div className="mt-2 flex gap-1">
                    <button
                      type="button"
                      disabled={isImporting}
                      onClick={() => handleAddItem(item, false)}
                      className="flex-1 py-1 rounded bg-[#252A38] hover:bg-[#38BDF8] hover:text-[#0D0F14] text-slate-200 text-[10px] font-medium flex items-center justify-center gap-0.5 transition-colors disabled:opacity-50"
                    >
                      {isImporting ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Plus className="w-3 h-3" />
                      )}
                      <span>{isImporting ? '...' : 'Layer'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isImporting}
                      title="Use as flag shape / map mask"
                      onClick={() => handleAddItem(item, true)}
                      className="px-2 py-1 rounded bg-[#252A38] hover:bg-[#E5A93C] hover:text-[#0D0F14] text-[#E5A93C] text-[10px] font-medium flex items-center justify-center gap-0.5 transition-colors disabled:opacity-50"
                    >
                      <MapIcon className="w-3 h-3" />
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
