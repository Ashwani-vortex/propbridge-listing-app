import React from 'react';
import { RefreshCw } from 'lucide-react';

const tabs = [
  { 
    id: 'projects', 
    label: 'Projects', 
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[14px] h-[14px]">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
      </svg>
    )
  },
  { 
    id: 'dld', 
    label: 'DLD Analytics', 
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[14px] h-[14px]">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    )
  },
  { 
    id: 'hotareas', 
    label: 'Hot Areas & Deals', 
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[14px] h-[14px]">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )
  },
  { 
    id: 'investment', 
    label: 'Investment Tools', 
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[14px] h-[14px]">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    )
  },
];

const ProjectsHeader = ({ activeTab, setActiveTab, totalProjects = 2181, dldCount = 21744, onRefresh }) => {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-slate-800 dark:text-[#f8fafc] flex items-center gap-2.5 m-0 transition-colors font-outfit">
            <svg viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[20px] h-[20px]">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
            Off-Plan Projects
          </h1>
          <p className="text-[13px] text-slate-500 dark:text-[#94a3b8] m-0 transition-colors mt-1 font-medium">
            Browse {totalProjects.toLocaleString()} premium projects from Bayut ·{' '}
            <span className="text-[#10b981] font-bold">
              {dldCount.toLocaleString()} DLD transactions
            </span>{' '}
            matched
          </p>
        </div>
        
        <button 
          onClick={onRefresh}
          className="inline-flex items-center gap-[8px] px-[22px] py-[11px] text-[14px] font-bold rounded-xl cursor-pointer bg-gradient-to-br from-[#f3e5ab] via-[#d4af37] to-[#aa8422] hover:shadow-[0_4px_12px_rgba(212,175,55,0.25)] text-black border-none transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
        >
          <RefreshCw className="w-[14px] h-[14px]" />
          Refresh
        </button>
      </div>

      <div className="flex gap-1.5 p-1 bg-white/40 dark:bg-[#161b26]/50 border border-slate-200/40 dark:border-white/[0.05] rounded-2xl backdrop-blur-md overflow-x-auto no-scrollbar transition-all w-fit shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4.5 py-2 rounded-xl text-[13px] font-bold cursor-pointer flex items-center gap-[6px] transition-all duration-300 border-0 whitespace-nowrap hover:scale-[1.02] active:scale-[0.98] ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa8422] text-black shadow-[0_4px_12px_rgba(212,175,55,0.25)] font-black'
                : 'bg-transparent text-slate-500 dark:text-[#94a3b8] hover:text-slate-800 dark:hover:text-[#f8fafc] hover:bg-slate-50/50 dark:hover:bg-white/5'
            }`}
          >
            <span className={activeTab === tab.id ? 'text-black' : 'text-slate-400 dark:text-[#94a3b8]'}>
              {tab.icon}
            </span>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProjectsHeader;
