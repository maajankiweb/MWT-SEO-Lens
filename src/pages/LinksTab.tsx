import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { SeoAuditReport } from '../types/seo';

interface LinksTabProps {
  report: SeoAuditReport;
}

type LinkFilter = 'all' | 'internal' | 'external' | 'nofollow' | 'empty';

export const LinksTab: React.FC<LinksTabProps> = ({ report }) => {
  const { links } = report;
  const [filter, setFilter] = useState<LinkFilter>('all');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(50);

  const filteredLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return links.links.filter((l) => {
      if (filter === 'internal' && l.type !== 'internal') return false;
      if (filter === 'external' && l.type !== 'external') return false;
      if (filter === 'nofollow' && !l.nofollow && !l.sponsored && !l.ugc) return false;
      if (filter === 'empty' && !l.hasEmptyAnchor) return false;
      if (q) {
        return (
          l.anchorText.toLowerCase().includes(q) ||
          l.resolvedUrl.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [links.links, filter, query]);

  const visibleLinks = filteredLinks.slice(0, visibleLimit);

  return (
    <div className="p-3.5 space-y-3">
      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-1.5">
        <div className="glass-card rounded-xl p-2 text-center">
          <div className="text-sm font-bold text-[#F8FAFC]">{links.total}</div>
          <div className="text-[10px] text-slate-400">Total</div>
        </div>
        <div className="glass-card rounded-xl p-2 text-center">
          <div className="text-sm font-bold text-[#22D3EE]">{links.internalCount}</div>
          <div className="text-[10px] text-slate-400">Internal</div>
        </div>
        <div className="glass-card rounded-xl p-2 text-center">
          <div className="text-sm font-bold text-[#8B5CF6]">{links.externalCount}</div>
          <div className="text-[10px] text-slate-400">External</div>
        </div>
        <div className="glass-card rounded-xl p-2 text-center">
          <div className="text-sm font-bold text-[#FBBF24]">{links.emptyAnchorCount}</div>
          <div className="text-[10px] text-slate-400">Empty Text</div>
        </div>
      </div>

      {/* Attribute Pills */}
      <div className="glass-card rounded-2xl p-2.5 flex flex-wrap gap-1.5 text-[10px]">
        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
          Nofollow: <strong className="text-[#F8FAFC]">{links.nofollowCount}</strong>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
          Sponsored: <strong className="text-[#F8FAFC]">{links.sponsoredCount}</strong>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
          UGC: <strong className="text-[#F8FAFC]">{links.ugcCount}</strong>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
          target="_blank": <strong className="text-[#F8FAFC]">{links.targetBlankCount}</strong>
        </span>
      </div>

      {/* Filter + Search */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(50);
            }}
            placeholder="Filter by anchor text or URL..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#171B30]/90 border border-white/10 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'internal', label: 'Internal' },
              { id: 'external', label: 'External' },
              { id: 'nofollow', label: 'Rel Attrs' },
              { id: 'empty', label: 'Empty Anchor' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                setVisibleLimit(50);
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-medium cursor-pointer transition-colors ${
                filter === f.id
                  ? 'bg-[#8B5CF6]/30 text-[#F8FAFC] border border-[#8B5CF6]/50'
                  : 'bg-[#171B30]/70 text-slate-400 border border-white/10 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Links List */}
      <div className="glass-card rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Showing {visibleLinks.length} of {filteredLinks.length} links
          </span>
        </div>

        {filteredLinks.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No matching links found.</p>
        ) : (
          <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
            {visibleLinks.map((link, idx) => (
              <div
                key={`${link.resolvedUrl}-${idx}`}
                className="rounded-xl bg-[#101522]/75 border border-white/10 p-2 text-[11px] space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-medium break-words ${
                      link.hasEmptyAnchor ? 'text-[#FBBF24] italic' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {link.anchorText}
                  </span>
                  <span
                    className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                      link.type === 'internal'
                        ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                        : link.type === 'external'
                          ? 'bg-[#8B5CF6]/20 text-[#8B5CF6]'
                          : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {link.type}
                  </span>
                </div>

                <p className="text-[10px] text-slate-400 break-all flex items-center gap-1">
                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  <span>{link.resolvedUrl}</span>
                </p>

                {(link.nofollow || link.sponsored || link.ugc || link.targetBlank) && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {link.nofollow && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#FBBF24]/15 text-[#FBBF24] rounded">
                        nofollow
                      </span>
                    )}
                    {link.sponsored && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#8B5CF6]/20 text-[#8B5CF6] rounded">
                        sponsored
                      </span>
                    )}
                    {link.ugc && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#22D3EE]/15 text-[#22D3EE] rounded">
                        ugc
                      </span>
                    )}
                    {link.targetBlank && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-white/10 text-slate-300 rounded">
                        _blank
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {visibleLimit < filteredLinks.length && (
          <button
            type="button"
            onClick={() => setVisibleLimit((n) => n + 50)}
            className="w-full py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-medium text-[#22D3EE] cursor-pointer"
          >
            Load 50 More ({filteredLinks.length - visibleLimit} remaining)
          </button>
        )}
      </div>

      {/* Honest Disclosure */}
      <p className="text-[10px] text-slate-400 leading-relaxed px-1">{links.limitationsNote}</p>
    </div>
  );
};
