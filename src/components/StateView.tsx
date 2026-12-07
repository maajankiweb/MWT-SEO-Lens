import React from 'react';
import { AlertTriangle, Loader2, ShieldAlert, ScanSearch } from 'lucide-react';

interface StateViewProps {
  mode: 'loading' | 'error' | 'restricted' | 'empty';
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const StateView: React.FC<StateViewProps> = ({ mode, title, message, onRetry }) => {
  if (mode === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center mb-4">
          <Loader2 className="w-6 h-6 text-[#22D3EE] animate-spin" />
        </div>
        <h2 className="text-sm font-semibold text-[#F8FAFC]">Analyzing Page SEO...</h2>
        <p className="text-xs text-slate-400 mt-1.5 max-w-[260px]">
          Inspecting metadata, headings, images, links, and technical signals locally in your browser.
        </p>
      </div>
    );
  }

  const isRestricted = mode === 'restricted';
  const Icon = isRestricted ? ShieldAlert : mode === 'empty' ? ScanSearch : AlertTriangle;
  const iconColor = isRestricted
    ? 'text-[#FBBF24]'
    : mode === 'empty'
      ? 'text-[#22D3EE]'
      : 'text-[#F87171]';

  return (
    <div className="p-4">
      <div className="glass-card rounded-2xl p-5 text-center flex flex-col items-center">
        <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <h2 className="text-sm font-semibold text-[#F8FAFC]">
          {title || (isRestricted ? 'Restricted Browser Page' : 'Unable to Scan Page')}
        </h2>
        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
          {message ||
            'Open any standard http:// or https:// website and click Rescan to run an on-page SEO audit.'}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] text-[#101522] hover:opacity-95 cursor-pointer"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};
