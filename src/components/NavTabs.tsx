import React from 'react';
import { LayoutDashboard, FileSearch, Link2, FileBarChart2 } from 'lucide-react';

export type DashboardTab = 'overview' | 'onpage' | 'links' | 'reports';

interface NavTabsProps {
  activeTab: DashboardTab;
  onSelect: (tab: DashboardTab) => void;
  issuesCount?: number;
}

const TABS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'onpage', label: 'On-Page SEO', icon: FileSearch },
  { id: 'links', label: 'Links', icon: Link2 },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
];

export const NavTabs: React.FC<NavTabsProps> = ({ activeTab, onSelect, issuesCount }) => {
  return (
    <nav
      aria-label="SEO Dashboard Sections"
      className="px-3 py-2 border-b border-white/10 bg-[#101522]/60 backdrop-blur-md"
    >
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#171B30]/90 border border-white/10">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-gradient-to-b from-[#8B5CF6]/30 to-[#22D3EE]/15 text-[#F8FAFC] border border-[#8B5CF6]/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#22D3EE]' : ''}`} />
              <span className="truncate max-w-full">{tab.label}</span>
              {tab.id === 'overview' && typeof issuesCount === 'number' && issuesCount > 0 && (
                <span className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FBBF24]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
