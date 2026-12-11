import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ShieldDivision, ShieldLayer, ShieldStyle } from '../types/flag';
import { CHARGES, CHARGE_CATEGORIES, type ChargeCategory } from '../data/charges';
import { SHIELD_DEFS, SHIELD_DIVISIONS, buildShieldDivisionMarkup } from '../data/shields';

interface HeraldryPanelProps {
  onAddShield: (opts: Partial<ShieldLayer>) => void;
  onAddCharge: (chargeId: string, name: string, fill?: string) => void;
}

export function HeraldryPanel({ onAddShield, onAddCharge }: HeraldryPanelProps) {
  const [subTab, setSubTab] = useState<'shields' | 'charges'>('shields');
  const [selectedDiv, setSelectedDiv] = useState<ShieldDivision>('quarterly');
  const [chargeCat, setChargeCat] = useState<'All' | ChargeCategory>('All');
  const [chargeQuery, setChargeQuery] = useState('');

  const filteredCharges = useMemo(() => {
    const q = chargeQuery.trim().toLowerCase();
    return CHARGES.filter((c) => {
      if (chargeCat !== 'All' && c.category !== chargeCat) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    });
  }, [chargeCat, chargeQuery]);

  const handleAddShieldStyle = (style: ShieldStyle, name: string) => {
    onAddShield({
      name: `${name} Shield`,
      shieldStyle: style,
      division: selectedDiv,
      colors: ['#C8102E', '#FACC15', '#003087', '#FFFFFF'],
      borderColor: '#FACC15',
      borderWidth: 4,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b border-[#2A303E] flex gap-1">
        <button
          type="button"
          onClick={() => setSubTab('shields')}
          className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
            subTab === 'shields'
              ? 'bg-[#E5A93C] text-[#0D0F14] font-semibold'
              : 'bg-[#1C202B] text-slate-300 hover:bg-[#252A38]'
          }`}
        >
          Shields (8)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('charges')}
          className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
            subTab === 'charges'
              ? 'bg-[#E5A93C] text-[#0D0F14] font-semibold'
              : 'bg-[#1C202B] text-slate-300 hover:bg-[#252A38]'
          }`}
        >
          Charges ({CHARGES.length})
        </button>
      </div>

      {subTab === 'shields' ? (
        <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Default Division Partition
            </div>
            <div className="flex flex-wrap gap-1">
              {SHIELD_DIVISIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDiv(d.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                    selectedDiv === d.id
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                      : 'bg-[#1C202B] text-slate-400 hover:text-slate-200 border border-[#2A303E]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Click Escutcheon to Add
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SHIELD_DEFS.map((s) => {
                const clipId = `prev-shield-${s.id}`;
                const divMarkup = buildShieldDivisionMarkup(
                  selectedDiv,
                  ['#C8102E', '#FACC15', '#003087', '#FFFFFF'],
                  6
                );
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleAddShieldStyle(s.id, s.name)}
                    className="group bg-[#1C202B] hover:bg-[#242937] border border-[#2A303E] hover:border-[#E5A93C]/60 rounded-lg p-2 flex flex-col items-center transition-all"
                  >
                    <svg viewBox="0 0 100 120" className="w-16 h-20 drop-shadow">
                      <defs>
                        <clipPath id={clipId}>
                          <path d={s.path} />
                        </clipPath>
                      </defs>
                      <g
                        clipPath={`url(#${clipId})`}
                        dangerouslySetInnerHTML={{ __html: divMarkup }}
                      />
                      <path d={s.path} fill="none" stroke="#FACC15" strokeWidth="4" />
                    </svg>
                    <span className="mt-1 text-[11px] font-semibold text-slate-100 group-hover:text-[#E5A93C]">
                      {s.name}
                    </span>
                    <span className="text-[9px] text-slate-400">{s.origin}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="p-2.5 space-y-2 border-b border-[#2A303E]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={chargeQuery}
                onChange={(e) => setChargeQuery(e.target.value)}
                placeholder="Search eagle, lion, crown, star..."
                className="w-full bg-[#0D0F14] border border-[#2A303E] focus:border-[#E5A93C] rounded pl-8 pr-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setChargeCat('All')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  chargeCat === 'All'
                    ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                    : 'bg-[#1C202B] text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              {CHARGE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setChargeCat(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    chargeCat === cat
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                      : 'bg-[#1C202B] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 grid grid-cols-3 gap-1.5 content-start">
            {filteredCharges.map((ch) => {
              const svgMarkup = ch.markup
                .replaceAll('{FILL}', '#E5A93C')
                .replaceAll('{FILL2}', '#FFFFFF');
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onAddCharge(ch.id, ch.name, '#FACC15')}
                  title={`${ch.name} (${ch.category})`}
                  className="group bg-[#1C202B] hover:bg-[#242937] border border-[#2A303E] hover:border-[#E5A93C]/60 rounded-lg p-1.5 flex flex-col items-center transition-all"
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="w-11 h-11"
                    dangerouslySetInnerHTML={{ __html: svgMarkup }}
                  />
                  <span className="mt-1 text-[10px] text-slate-300 group-hover:text-[#E5A93C] truncate w-full text-center">
                    {ch.name}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
