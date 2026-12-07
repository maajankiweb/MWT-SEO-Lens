import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../styles/index.css';
import type { SeoAuditReport } from '../types/seo';

const PrintableReport: React.FC = () => {
  const [report, setReport] = useState<SeoAuditReport | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.get(['mwtLastAuditReport'], (res) => {
        if (res?.mwtLastAuditReport) {
          setReport(res.mwtLastAuditReport as SeoAuditReport);
        }
        setLoaded(true);
      });
    } else {
      setLoaded(true);
    }
  }, []);

  if (!loaded) {
    return <div className="p-10 text-center text-slate-600">Loading audit report...</div>;
  }

  if (!report) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white rounded-2xl shadow border border-slate-200 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Audit Report Found</h1>
        <p className="text-sm text-slate-600 mt-2">
          Run an SEO scan using the MWT SEO Lens popup first, then click Print Report.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white min-h-screen text-slate-900">
      {/* Action Bar */}
      <div className="no-print flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
        <span className="text-sm font-medium text-slate-500">
          MWT SEO Lens — Client-Ready Printable Report
        </span>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Report Header */}
      <header className="rounded-2xl bg-[#101522] text-white p-6 mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#22D3EE]">
            Maajanki Web Tech
          </p>
          <h1 className="text-2xl font-bold mt-1">MWT SEO Lens — On-Page SEO Audit</h1>
          <p className="text-xs text-slate-300 mt-1">
            Understand Your Website. Improve Your SEO. • https://maajankiwebtech.com/
          </p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-extrabold text-[#22D3EE]">
            {report.scoring.overallScore}/100
          </div>
          <div className="text-xs text-slate-300">{report.scoring.healthLabel}</div>
        </div>
      </header>

      {/* URL & Metadata */}
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 mb-6 text-sm space-y-1">
        <p>
          <strong>Audited URL:</strong> {report.url}
        </p>
        <p>
          <strong>Page Title:</strong> {report.title}
        </p>
        <p>
          <strong>Audit Date:</strong> {new Date(report.auditedAt).toLocaleString()}
        </p>
        <p className="text-xs text-slate-500 pt-1">{report.scoring.methodologyNote}</p>
      </section>

      {/* Category Scores */}
      <section className="mb-6">
        <h2 className="text-lg font-bold mb-3">Category Scores</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {report.scoring.categories.map((cat) => (
            <div key={cat.key} className="rounded-xl border border-slate-200 p-3">
              <div className="text-xs font-semibold text-slate-500">{cat.label}</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {cat.applicable ? `${cat.earnedPoints} / ${cat.maxPoints}` : 'N/A'}
              </div>
              <div className="text-xs text-slate-500">
                {cat.applicable ? `${cat.percentage}%` : 'Not applicable'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Passed Checks */}
      <section className="mb-6">
        <h2 className="text-lg font-bold mb-2">
          Passed Checks ({report.scoring.passedChecks.length})
        </h2>
        <ul className="space-y-1.5 text-sm">
          {report.scoring.passedChecks.map((c) => (
            <li key={c.id} className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5">
              <strong className="text-emerald-800">{c.title}:</strong>{' '}
              <span className="text-slate-700">{c.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Issues */}
      <section className="mb-8">
        <h2 className="text-lg font-bold mb-2">
          Issues & Recommendations ({report.scoring.issues.length})
        </h2>
        {report.scoring.issues.length === 0 ? (
          <p className="text-sm text-emerald-700">No on-page SEO issues detected.</p>
        ) : (
          <div className="space-y-3">
            {report.scoring.issues.map((issue) => (
              <div key={issue.id} className="rounded-xl border border-slate-200 p-3.5 text-sm">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                    {issue.severity}
                  </span>
                  <strong className="text-slate-900">{issue.title}</strong>
                </div>
                <p className="text-slate-700 text-xs mt-1">
                  <strong>Why it matters:</strong> {issue.whyItMatters}
                </p>
                <p className="text-slate-800 text-xs mt-1">
                  <strong>Recommendation:</strong> {issue.recommendation}
                </p>
                {issue.affectedElement && (
                  <p className="text-slate-500 text-xs mt-1 break-all">
                    <strong>Affected:</strong> {issue.affectedElement}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="rounded-xl bg-[#171B30] text-white p-4 text-xs flex items-center justify-between">
        <div>
          <strong>Need Help Improving Your Website SEO?</strong>
          <p className="text-slate-300 mt-0.5">
            Get Professional SEO Assistance from Maajanki Web Tech.
          </p>
        </div>
        <span className="text-[#22D3EE] font-semibold">https://maajankiwebtech.com/</span>
      </footer>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('report-root')!).render(
  <React.StrictMode>
    <PrintableReport />
  </React.StrictMode>
);
