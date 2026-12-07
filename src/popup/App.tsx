import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { auditActiveTab, type ActiveTabAuditOutcome } from '../chrome/tabAudit';
import { Header } from '../components/Header';
import { NavTabs, type DashboardTab } from '../components/NavTabs';
import { StateView } from '../components/StateView';
import { LinksTab } from '../pages/LinksTab';
import { OnPageTab } from '../pages/OnPageTab';
import { OverviewTab } from '../pages/OverviewTab';
import { ReportsTab } from '../pages/ReportsTab';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [outcome, setOutcome] = useState<ActiveTabAuditOutcome | null>(null);
  const [showAbout, setShowAbout] = useState<boolean>(false);

  const runScan = useCallback(async () => {
    setIsScanning(true);
    const result = await auditActiveTab();
    setOutcome(result);
    setIsScanning(false);
  }, []);

  useEffect(() => {
    runScan();
  }, [runScan]);

  return (
    <div className="popup-shell flex flex-col text-[#F8FAFC] overflow-hidden">
      <Header
        isScanning={isScanning}
        onRescan={runScan}
        showAbout={showAbout}
        onToggleAbout={() => setShowAbout((v) => !v)}
      />

      {showAbout && (
        <div className="mx-3.5 mt-3 glass-card rounded-2xl p-3.5 border border-[#8B5CF6]/40 space-y-2 relative">
          <button
            type="button"
            onClick={() => setShowAbout(false)}
            aria-label="Close About"
            className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5 text-[#22D3EE]">
            <ShieldCheck className="w-4 h-4" />
            <h2 className="text-xs font-bold">About MWT SEO Lens</h2>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Built by <strong className="text-white">Maajanki Web Tech</strong>, MWT SEO Lens is a
            100% local, privacy-first on-page SEO analyzer. No browsing history or webpage content
            leaves your browser.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <a
              href="https://maajankiwebtech.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#22D3EE] hover:underline font-medium"
            >
              <span>Visit Maajanki Web Tech</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-slate-600">•</span>
            <a
              href="https://maajankiwebtech.com/mwt-seo-lens-privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white hover:underline"
            >
              <span>Privacy Policy</span>
            </a>
          </div>
        </div>
      )}

      {outcome?.ok && outcome.report && (
        <NavTabs
          activeTab={activeTab}
          onSelect={setActiveTab}
          issuesCount={outcome.report.scoring.issues.length}
        />
      )}

      <main className="flex-1 overflow-y-auto">
        {isScanning ? (
          <StateView mode="loading" />
        ) : !outcome ? (
          <StateView mode="empty" onRetry={runScan} />
        ) : !outcome.ok || !outcome.report ? (
          <StateView
            mode={outcome.isRestrictedPage ? 'restricted' : 'error'}
            title={outcome.errorTitle}
            message={outcome.errorMessage}
            onRetry={outcome.isRestrictedPage ? undefined : runScan}
          />
        ) : activeTab === 'overview' ? (
          <OverviewTab report={outcome.report} onJumpToOnPage={() => setActiveTab('onpage')} />
        ) : activeTab === 'onpage' ? (
          <OnPageTab report={outcome.report} />
        ) : activeTab === 'links' ? (
          <LinksTab report={outcome.report} />
        ) : (
          <ReportsTab report={outcome.report} />
        )}
      </main>

      <footer className="px-3.5 py-2 border-t border-white/10 bg-[#101522]/90 flex items-center justify-between text-[10px] text-slate-400">
        <span>
          By{' '}
          <a
            href="https://maajankiwebtech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-200 hover:text-[#22D3EE] font-medium transition-colors"
          >
            Maajanki Web Tech
          </a>
        </span>
        <a
          href="https://maajankiwebtech.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#22D3EE] hover:underline font-medium"
        >
          SEO Services →
        </a>
      </footer>
    </div>
  );
};
