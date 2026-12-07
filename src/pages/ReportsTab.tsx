import React, { useState } from 'react';
import { FileDown, FileJson, Printer, ExternalLink, Sparkles, Check } from 'lucide-react';
import type { SeoAuditReport } from '../types/seo';
import { downloadJsonReport } from '../reports/jsonExporter';
import { downloadPdfReport } from '../reports/pdfExporter';

interface ReportsTabProps {
  report: SeoAuditReport;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({ report }) => {
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const handleDownloadPdf = () => {
    downloadPdfReport(report);
    setExportStatus('PDF report downloaded.');
    setTimeout(() => setExportStatus(null), 2500);
  };

  const handleDownloadJson = () => {
    downloadJsonReport(report);
    setExportStatus('JSON report downloaded.');
    setTimeout(() => setExportStatus(null), 2500);
  };

  const handlePrintReport = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.create && chrome.runtime?.getURL) {
      chrome.tabs.create({ url: chrome.runtime.getURL('report.html') });
    } else {
      window.open('report.html', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="p-3.5 space-y-3">
      {/* Client-Ready Report Preview Card */}
      <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              Maajanki Web Tech
            </p>
            <h2 className="text-sm font-bold text-[#F8FAFC]">Export SEO Audit Report</h2>
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-xs font-bold text-[#F8FAFC]">
            {report.scoring.overallScore}/100
          </div>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          Generate a client-ready report containing overall & category scores, passed checks,
          prioritized recommendations, and Maajanki Web Tech attribution.
        </p>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] text-[#101522] hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer shadow-md shadow-[#8B5CF6]/20"
          >
            <FileDown className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium bg-[#101522]/80 border border-white/15 text-[#F8FAFC] hover:border-[#22D3EE]/50 transition-colors cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Download JSON</span>
            </button>

            <button
              type="button"
              onClick={handlePrintReport}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-medium bg-[#101522]/80 border border-white/15 text-[#F8FAFC] hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#34D399] bg-[#34D399]/10 border border-[#34D399]/25 rounded-xl px-2.5 py-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>{exportStatus}</span>
          </div>
        )}
      </div>

      {/* Optional Non-Intrusive Agency CTA */}
      <div className="glass-card rounded-2xl p-3.5 border border-[#8B5CF6]/25 space-y-2">
        <div className="flex items-center gap-1.5 text-[#22D3EE]">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-[11px] font-semibold uppercase tracking-wide">
            Professional SEO Services
          </span>
        </div>
        <h3 className="text-xs font-bold text-[#F8FAFC]">
          Need Help Improving Your Website SEO?
        </h3>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          Get Professional SEO Assistance from Maajanki Web Tech — technical audits, content
          optimization, and conversion-focused web engineering.
        </p>
        <div className="flex items-center gap-2 pt-1">
          <a
            href="https://maajankiwebtech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-white/15 text-[#F8FAFC] transition-colors"
          >
            <span>Visit Our Website</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://maajankiwebtech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-[11px] font-semibold bg-[#8B5CF6]/25 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/40 text-[#F8FAFC] transition-colors"
          >
            <span>Request SEO Consultation</span>
          </a>
        </div>
      </div>
    </div>
  );
};
