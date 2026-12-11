import { useState, useRef, useEffect } from 'react';
import { HERALDIC_TINCTURES, VEXILLOLOGY_PALETTES } from '../data/palettes';

interface ColorInputProps {
  label?: string;
  value: string;
  onChange: (hex: string) => void;
  allowTransparent?: boolean;
}

export function ColorInput({ label, value, onChange, allowTransparent = false }: ColorInputProps) {
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);

  const isTransparent = value === 'transparent';

  return (
    <div className="relative" ref={popRef}>
      <div className="flex items-center gap-2">
        {label && <span className="text-[11px] text-slate-400 min-w-[70px] truncate">{label}</span>}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 flex-1 min-w-0 bg-[#0D0F14] border border-[#2A303E] hover:border-[#3A4255] rounded px-2 py-1 text-left transition-colors"
        >
          <span
            className="w-4 h-4 rounded-sm border border-white/20 shrink-0 studio-checkerboard-sm"
            style={{ backgroundColor: isTransparent ? 'transparent' : value }}
          />
          <span className="text-[11px] font-mono-code text-slate-200 truncate">
            {isTransparent ? 'none' : value.toUpperCase()}
          </span>
        </button>
        <input
          type="color"
          aria-label={label || 'Pick color'}
          value={isTransparent ? '#000000' : /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-7 h-7 p-0 bg-transparent border border-[#2A303E] rounded cursor-pointer shrink-0"
        />
      </div>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-64 bg-[#151821] border border-[#2A303E] rounded-lg shadow-2xl p-2.5 space-y-2.5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
              Heraldic Tinctures
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {HERALDIC_TINCTURES.map((t) => (
                <button
                  key={t.heraldic}
                  type="button"
                  title={`${t.name}`}
                  onClick={() => {
                    onChange(t.hex);
                    setOpen(false);
                  }}
                  className="h-6 rounded border border-white/15 hover:scale-110 transition-transform"
                  style={{ backgroundColor: t.hex }}
                />
              ))}
            </div>
          </div>

          {VEXILLOLOGY_PALETTES.map((group) => (
            <div key={group.name}>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                {group.name}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {group.colors.map((c) => (
                  <button
                    key={`${group.name}-${c.label}`}
                    type="button"
                    title={`${c.label} (${c.hex})`}
                    onClick={() => {
                      onChange(c.hex);
                      setOpen(false);
                    }}
                    className="h-5 rounded-sm border border-white/15 hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          ))}

          {allowTransparent && (
            <button
              type="button"
              onClick={() => {
                onChange('transparent');
                setOpen(false);
              }}
              className="w-full text-[11px] py-1 rounded bg-[#1C202B] hover:bg-[#252A38] text-slate-300 border border-[#2A303E]"
            >
              Set Transparent
            </button>
          )}
        </div>
      )}
    </div>
  );
}
