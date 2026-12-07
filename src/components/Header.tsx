import React from 'react';
import { RefreshCw, Info, Search } from 'lucide-react';

interface HeaderProps {
  isScanning: boolean;
  onRescan: () => void;
  showAbout: boolean;
  onToggleAbout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isScanning,
  onRescan,
  showAbout,
  onToggleAbout,
}) => {
  return (
    <header className="px-3.5 pt-3 pb-2.5 border-b border-white/10 bg-[#101522]/80 backdrop-blur-md sticky top-0 z-20">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] p-[1.5px] shrink-0 shadow-md shadow-[#8B5CF6]/20">
            <div className="w-full h-full rounded-[10px] bg-[#101522] flex items-center justify-center">
              <Search className="w-4 h-4 text-[#22D3EE]" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold tracking-tight text-[#F8FAFC] truncate">
                MWT SEO Lens
              </h1>
              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#8B5CF6] border border-[#8B5CF6]/30">
                Free
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              Understand Your Website. Improve Your SEO.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleAbout}
            title="About MWT SEO Lens"
            aria-label="About MWT SEO Lens"
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              showAbout
                ? 'bg-[#8B5CF6]/25 border-[#8B5CF6]/50 text-[#F8FAFC]'
                : 'bg-[#171B30]/80 border-white/10 text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRescan}
            disabled={isScanning}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] text-[#101522] hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer shadow-sm shadow-[#8B5CF6]/25"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning' : 'Rescan'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
