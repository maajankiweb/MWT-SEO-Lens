import React, { useState } from 'react';
import {
  Tag,
  Heading,
  Image as ImageIcon,
  Cpu,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import type { SeoAuditReport } from '../types/seo';

interface OnPageTabProps {
  report: SeoAuditReport;
}

type OnPageSubTab = 'meta' | 'headings' | 'images' | 'technical';

export const OnPageTab: React.FC<OnPageTabProps> = ({ report }) => {
  const [subTab, setSubTab] = useState<OnPageSubTab>('meta');
  const { metadata, headings, images, technical } = report;

  const subTabs: Array<{ id: OnPageSubTab; label: string; icon: React.FC<{ className?: string }> }> =
    [
      { id: 'meta', label: 'Meta', icon: Tag },
      { id: 'headings', label: 'Headings', icon: Heading },
      { id: 'images', label: 'Images', icon: ImageIcon },
      { id: 'technical', label: 'Tech & Social', icon: Cpu },
    ];

  return (
    <div className="p-3.5 space-y-3">
      {/* Sub-navigation */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl glass-card">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#8B5CF6]/30 text-[#F8FAFC] border border-[#8B5CF6]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className={`w-3 h-3 ${active ? 'text-[#22D3EE]' : ''}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* META TAG ANALYZER */}
      {subTab === 'meta' && (
        <div className="space-y-2.5">
          <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F8FAFC]">Title Tag</span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  !metadata.hasTitle
                    ? 'bg-[#F87171]/20 text-[#F87171]'
                    : metadata.titleLength >= 30 && metadata.titleLength <= 60
                      ? 'bg-[#34D399]/20 text-[#34D399]'
                      : 'bg-[#FBBF24]/20 text-[#FBBF24]'
                }`}
              >
                {metadata.hasTitle ? `${metadata.titleLength} chars` : 'Missing'}
              </span>
            </div>
            <p className="text-xs text-slate-200 bg-[#101522]/70 rounded-xl p-2.5 border border-white/10 break-words">
              {metadata.title ?? 'No <title> tag found on this page.'}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#F8FAFC]">Meta Description</span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  !metadata.hasDescription
                    ? 'bg-[#F87171]/20 text-[#F87171]'
                    : metadata.descriptionLength >= 120 && metadata.descriptionLength <= 160
                      ? 'bg-[#34D399]/20 text-[#34D399]'
                      : 'bg-[#FBBF24]/20 text-[#FBBF24]'
                }`}
              >
                {metadata.hasDescription ? `${metadata.descriptionLength} chars` : 'Missing'}
              </span>
            </div>
            <p className="text-xs text-slate-200 bg-[#101522]/70 rounded-xl p-2.5 border border-white/10 break-words">
              {metadata.description ?? 'No <meta name="description"> tag found.'}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 py-1 border-b border-white/10">
              <span className="text-slate-400">Meta Robots</span>
              <span className="text-slate-200 font-medium truncate max-w-[200px]">
                {metadata.robots ?? 'Not set (default)'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-1 border-b border-white/10">
              <span className="text-slate-400">Canonical URL</span>
              <span className="text-slate-200 font-medium truncate max-w-[200px]" title={metadata.canonical ?? ''}>
                {metadata.canonical ?? 'Missing'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-1 border-b border-white/10">
              <span className="text-slate-400">HTML Lang</span>
              <span className="text-slate-200 font-medium">{metadata.lang ?? 'Missing'}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-slate-400">Charset</span>
              <span className="text-slate-200 font-medium">{metadata.charset ?? 'Missing'}</span>
            </div>
          </div>
        </div>
      )}

      {/* HEADING ANALYZER */}
      {subTab === 'headings' && (
        <div className="space-y-2.5">
          <div className="glass-card rounded-2xl p-3.5">
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-2">Heading Tag Counts</h3>
            <div className="grid grid-cols-6 gap-1.5">
              {(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map((tag) => (
                <div
                  key={tag}
                  className="rounded-xl bg-[#101522]/80 border border-white/10 py-2 text-center"
                >
                  <div className="text-[10px] uppercase text-slate-400 font-semibold">{tag}</div>
                  <div className="text-sm font-bold text-[#F8FAFC] mt-0.5">{headings.counts[tag]}</div>
                </div>
              ))}
            </div>
            {(headings.missingH1 || headings.multipleH1 || headings.emptyHeadingsCount > 0) && (
              <div className="mt-2.5 space-y-1 text-[11px]">
                {headings.missingH1 && (
                  <p className="text-[#F87171] flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 shrink-0" /> Missing H1 tag
                  </p>
                )}
                {headings.multipleH1 && (
                  <p className="text-[#FBBF24] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> Multiple H1 tags ({headings.counts.h1})
                  </p>
                )}
                {headings.emptyHeadingsCount > 0 && (
                  <p className="text-[#FBBF24] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {headings.emptyHeadingsCount} empty heading(s)
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-3.5">
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-2">
              Heading Hierarchy ({headings.total})
            </h3>
            {headings.headings.length === 0 ? (
              <p className="text-xs text-slate-400">No H1–H6 headings found on this page.</p>
            ) : (
              <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                {headings.headings.map((h) => (
                  <div
                    key={`${h.order}-${h.tag}`}
                    className="flex items-start gap-2 text-[11px] py-1 border-b border-white/5 last:border-0"
                    style={{ paddingLeft: `${(h.level - 1) * 8}px` }}
                  >
                    <span className="px-1.5 py-0.5 rounded bg-[#8B5CF6]/25 text-[#22D3EE] font-bold text-[9px] shrink-0">
                      {h.tag}
                    </span>
                    <span
                      className={`break-words ${
                        h.isEmpty ? 'text-[#F87171] italic' : 'text-slate-200'
                      }`}
                    >
                      {h.text}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* IMAGE SEO ANALYZER */}
      {subTab === 'images' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            <div className="glass-card rounded-xl p-2 text-center">
              <div className="text-sm font-bold text-[#F8FAFC]">{images.total}</div>
              <div className="text-[10px] text-slate-400">Total</div>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <div className="text-sm font-bold text-[#34D399]">{images.withAlt}</div>
              <div className="text-[10px] text-slate-400">With Alt</div>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <div className="text-sm font-bold text-[#F87171]">{images.missingAlt}</div>
              <div className="text-[10px] text-slate-400">No Alt</div>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <div className="text-sm font-bold text-[#FBBF24]">{images.emptyAlt}</div>
              <div className="text-[10px] text-slate-400">Empty Alt</div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#F8FAFC]">
                Problematic Images ({images.problematicImages.length})
              </h3>
              <span className="text-[10px] text-slate-400">
                {images.withDimensions}/{images.total} with dimensions
              </span>
            </div>

            {images.total === 0 ? (
              <p className="text-xs text-slate-400">No &lt;img&gt; elements detected on this page.</p>
            ) : images.problematicImages.length === 0 ? (
              <p className="text-xs text-[#34D399] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> All images have descriptive alt attributes.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[175px] overflow-y-auto pr-1">
                {images.problematicImages.slice(0, 30).map((img, idx) => (
                  <div
                    key={`${img.src}-${idx}`}
                    className="rounded-xl bg-[#101522]/75 border border-white/10 p-2 text-[10px]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`font-bold uppercase ${
                          img.altStatus === 'missing' ? 'text-[#F87171]' : 'text-[#FBBF24]'
                        }`}
                      >
                        {img.altStatus === 'missing' ? 'Missing alt' : 'Empty alt=""'}
                      </span>
                      {img.width && img.height && (
                        <span className="text-slate-400">
                          {img.width}×{img.height}px
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300 break-all">{img.src}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-3 text-[11px] text-slate-300 leading-relaxed">
            <span className="font-semibold text-[#22D3EE]">Image SEO Tip: </span>
            Use concise, descriptive alt text for informative photos and diagrams so screen readers
            and search engines understand them. Reserve <code className="text-slate-100">alt=""</code>{' '}
            only for purely decorative graphics, and specify width/height attributes to prevent layout shifts.
          </div>
        </div>
      )}

      {/* TECHNICAL & SOCIAL SEO ANALYZER */}
      {subTab === 'technical' && (
        <div className="space-y-2.5">
          <div className="glass-card rounded-2xl p-3.5 space-y-2 text-xs">
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-1">Technical Signals</h3>
            {[
              { label: 'HTTPS Status', ok: technical.isHttps, val: technical.isHttps ? 'Secure (HTTPS)' : 'Not HTTPS' },
              { label: 'Viewport Meta', ok: technical.hasViewport, val: technical.hasViewport ? 'Configured' : 'Missing' },
              { label: 'Canonical Tag', ok: Boolean(technical.canonical), val: technical.canonical ? 'Present' : 'Missing' },
              { label: 'HTML Lang', ok: Boolean(technical.htmlLang), val: technical.htmlLang ?? 'Missing' },
              { label: 'Robots Meta', ok: !metadata.isNoindex, val: technical.robotsMeta ?? 'Default (Indexable)' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-2 py-1 border-b border-white/10 last:border-0">
                <span className="text-slate-400">{row.label}</span>
                <span className={`font-medium truncate max-w-[190px] ${row.ok ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                  {row.val}
                </span>
              </div>
            ))}
            <p className="text-[10px] text-slate-400 pt-1 leading-relaxed">
              {technical.xRobotsTagNote}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-3.5 space-y-2 text-xs">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Structured Data & Social</h3>
            <div className="flex items-center justify-between py-1 border-b border-white/10">
              <span className="text-slate-400">Schema / JSON-LD</span>
              <span className="text-slate-200 font-medium text-right">
                {technical.hasStructuredData
                  ? technical.structuredData.map((s) => `${s.format} (${s.types.join(', ')})`).join('; ')
                  : 'None detected'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-white/10">
              <span className="text-slate-400">Open Graph Tags</span>
              <span className="text-slate-200 font-medium">
                {technical.openGraph.presentCount} / 5 core tags
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-400">Twitter Card Tags</span>
              <span className="text-slate-200 font-medium">
                {technical.twitterCard.presentCount} / 4 core tags
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
