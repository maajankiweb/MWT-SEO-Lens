import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Globe,
  Clock,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from 'lucide-react';
import type { SeoAuditReport, SeoIssue } from '../types/seo';
import { ScoreRing } from '../components/ScoreRing';

interface OverviewTabProps {
  report: SeoAuditReport;
  onJumpToOnPage: () => void;
}

const SEVERITY_STYLES: Record<SeoIssue['severity'], string> = {
  High: 'bg-[#F87171]/15 text-[#F87171] border-[#F87171]/30',
  Medium: 'bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/30',
  Low: 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30',
};

export const OverviewTab: React.FC<OverviewTabProps> = ({ report }) => {
  const { scoring } = report;
  const [showMethodology, setShowMethodology] = useState(false);
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(null);

  const healthColor =
    scoring.overallScore >= 85
      ? 'text-[#34D399]'
      : scoring.overallScore >= 70
        ? 'text-[#22D3EE]'
        : scoring.overallScore >= 50
          ? 'text-[#FBBF24]'
          : 'text-[#F87171]';

  return (
    <div className="p-3.5 space-y-3">
      {/* Site Identity Card */}
      <div className="glass-card rounded-2xl p-3">
        <div className="flex items-start gap-2">
          <Globe className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#F8FAFC] truncate" title={report.title}>
              {report.title || 'Untitled Page'}
            </p>
            <p className="text-[11px] text-slate-400 truncate mt-0.5" title={report.url}>
              {report.url}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#8B5CF6]" />
            Last scan: {new Date(report.auditedAt).toLocaleTimeString()}
          </span>
          <span className="text-[#34D399] font-medium">Local DOM Scan Complete</span>
        </div>
      </div>

      {/* Score & Health Card */}
      <div className="glass-card rounded-2xl p-3.5">
        <div className="flex items-center gap-3.5">
          <ScoreRing score={scoring.overallScore} healthLabel={scoring.healthLabel} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                SEO Health
              </span>
              <button
                type="button"
                onClick={() => setShowMethodology((v) => !v)}
                className="flex items-center gap-1 text-[10px] text-[#22D3EE] hover:underline cursor-pointer"
              >
                <HelpCircle className="w-3 h-3" />
                How scored?
              </button>
            </div>
            <p className={`text-base font-bold mt-0.5 ${healthColor}`}>{scoring.healthLabel}</p>
            <div className="grid grid-cols-2 gap-2 mt-2.5">
              <div className="rounded-xl bg-[#34D399]/10 border border-[#34D399]/25 px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[#34D399]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">{scoring.passedChecks.length}</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">Passed</p>
              </div>
              <div className="rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/25 px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[#FBBF24]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">{scoring.issues.length}</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">Issues</p>
              </div>
            </div>
          </div>
        </div>

        {showMethodology && (
          <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-slate-300 leading-relaxed bg-black/20 rounded-xl p-2.5">
            {scoring.methodologyNote}
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#F8FAFC]">Category Breakdown</h2>
          <span className="text-[10px] text-slate-400">
            {scoring.totalEarnedPoints} / {scoring.totalApplicablePoints} pts
          </span>
        </div>
        <div className="space-y-2">
          {scoring.categories.map((cat) => (
            <div key={cat.key}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-200 font-medium">{cat.label}</span>
                {cat.applicable ? (
                  <span className="text-slate-300 font-semibold">
                    {cat.earnedPoints}/{cat.maxPoints} ({cat.percentage}%)
                  </span>
                ) : (
                  <span className="text-slate-400 italic">N/A</span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] transition-all duration-500"
                  style={{ width: `${cat.applicable && cat.percentage !== null ? cat.percentage : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Recommendations */}
      <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#F8FAFC]">
            Quick Recommendations ({scoring.issues.length})
          </h2>
        </div>

        {scoring.issues.length === 0 ? (
          <div className="rounded-xl bg-[#34D399]/10 border border-[#34D399]/25 p-3 text-xs text-[#34D399]">
            Great job! No on-page SEO issues were detected in this scan.
          </div>
        ) : (
          <div className="space-y-2">
            {scoring.issues.map((issue) => {
              const isOpen = expandedIssueId === issue.id;
              return (
                <div
                  key={issue.id}
                  className="rounded-xl bg-[#101522]/70 border border-white/10 p-2.5 transition-colors hover:border-[#8B5CF6]/40"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedIssueId(isOpen ? null : issue.id)}
                    className="w-full flex items-start justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                            SEVERITY_STYLES[issue.severity]
                          }`}
                        >
                          {issue.severity}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#F8FAFC] leading-snug">
                        {issue.title}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1.5 text-[11px] text-slate-300">
                      <p>
                        <span className="font-semibold text-slate-200">Why it matters: </span>
                        {issue.whyItMatters}
                      </p>
                      <p>
                        <span className="font-semibold text-[#22D3EE]">Fix: </span>
                        {issue.recommendation}
                      </p>
                      {issue.affectedElement && (
                        <p className="text-[10px] text-slate-400 break-all bg-black/25 rounded-lg p-1.5">
                          <span className="font-semibold text-slate-300">Affected: </span>
                          {issue.affectedElement}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
