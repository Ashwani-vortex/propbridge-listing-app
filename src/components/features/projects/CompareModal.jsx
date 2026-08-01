import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X } from 'lucide-react';
import { useProjects } from '../../../context/ProjectContext';
import { useToast } from '../../../context/ToastContext';

// Modular Components
import TableTab from './compare/TableTab';
import RadarTab from './compare/RadarTab';
import ScoringTab from './compare/ScoringTab';
import ExportTab from './compare/ExportTab';
import ComparisonPrintView from './compare/ComparisonPrintView';

const TABS = ['Table', 'Radar', 'Scoring', 'Export'];

const CompareModal = ({ onClose }) => {
  const { compareList } = useProjects();
  const [activeTab, setActiveTab] = useState('Table');
  const [weights, setWeights] = useState({
    Price: 5,
    Location: 5,
    Size: 5,
    Yield: 5,
    Developer: 5
  });

  if (compareList.length === 0) return null;

  // Normalize compareList projects to support both raw (abbreviated) and transformed (verbose) properties
  const normalizedProjects = compareList.map(p => {
    if (!p) return null;
    return {
      ...p,
      // Abbreviated raw keys (expected by CompareHelpers and sub-tabs)
      i: p.id ?? p.i,
      t: p.title ?? p.t,
      p: p.price ?? p.p,
      tp: p.tp ?? (p.type ? { main: p.type.main, sub: p.type.sub } : null),
      a: p.a ?? (p.area ? { built_up: p.area.builtUp, unit: p.area.unit } : null),
      ur: p.ur ?? p.rooms ?? [],
      ac: p.ac ?? p.unitsCount ?? 0,
      c: p.c ?? p.location?.community ?? '',
      ci: p.ci ?? p.location?.city ?? '',
      d: p.d ?? p.developer?.name ?? '',
      cv: p.cv ?? p.media?.coverImage ?? '',
      photos: p.photos ?? p.media?.photos ?? [],
      cs: p.cs ?? p.status?.completionStatus ?? 'under-construction',
      cd: p.cd ?? p.status?.completionDate ?? '',
      pp: p.pp ?? (p.paymentPlan ? p.paymentPlan.map(plan => ({
        down_payment_percent: plan.downPayment,
        pre_handover_percent: plan.preHandover,
        handover_percent: plan.handover,
        post_handover_percent: plan.postHandover,
      })) : []),
      score: p.score ?? 75,

      // Verbose transformed keys (expected by other common components)
      id: p.id ?? p.i,
      title: p.title ?? p.t,
      price: p.price ?? p.p,
      type: p.type ?? (p.tp ? { main: p.tp.main, sub: p.tp.sub } : null),
      area: p.area ?? (p.a ? { builtUp: p.a.built_up, unit: p.a.unit } : null),
      rooms: p.rooms ?? p.ur ?? [],
      unitsCount: p.unitsCount ?? p.ac ?? 0,
      location: p.location ?? { community: p.c ?? '', city: p.ci ?? '', coordinates: p.coordinates ?? null },
      developer: p.developer ?? { id: p.developer_id ?? null, name: p.d ?? '', logo: p.developer_logo ?? p.dl ?? '' },
      media: p.media ?? { coverImage: p.cv ?? '', photos: p.photos ?? [] },
      status: p.status ?? { completionStatus: p.cs ?? 'under-construction', completionDate: p.cd ?? '' },
      paymentPlan: p.paymentPlan ?? (p.pp ? p.pp.map(plan => ({
        downPayment: plan.down_payment_percent,
        preHandover: plan.pre_handover_percent,
        handover: plan.handover_percent,
        postHandover: plan.post_handover_percent,
      })) : []),
    };
  }).filter(Boolean);

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[100] bg-black/60 dark:bg-black/80 flex items-start justify-center pt-8 px-4 pb-4 overflow-auto compare-modal-portal backdrop-blur-sm animate-in fade-in duration-300">

      {/* Sleek, Rounded Overlay Panel with Soft Mesh Glow */}
      <div className="w-full max-w-5xl bg-white/95 dark:bg-slate-900/95 rounded-[24px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] dark:shadow-[0_32px_64px_-12px_rgba(0,0,0,0.7)] flex flex-col max-h-[92vh] screen-only-modal border border-slate-200/50 dark:border-slate-800/80 relative overflow-hidden backdrop-blur-xl animate-modal-up z-20">

        {/* Soft elegant gradient mesh layers */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#ccab59]/10 via-transparent to-transparent -rotate-45 translate-x-32 -translate-y-32 rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-blue-500/5 via-transparent to-transparent translate-x-[-100px] translate-y-[100px] rounded-full pointer-events-none" />

        {/* Header with high-fidelity branding details */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-slate-100 dark:border-slate-800/50 flex-shrink-0 no-print compare-header z-10 bg-white/40 dark:bg-slate-900/40">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[15px] font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
              Project Comparison <span className="text-[#ccab59] text-[10px] font-medium leading-none px-1.5 py-0.5 rounded bg-[#ccab59]/10">Intelligence Suite</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[#ccab59]/10 text-[#ccab59] text-[8px] font-extrabold uppercase tracking-wider">{normalizedProjects.length} Selected Items</span>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">VortexWeb Developer Benchmarks</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:rotate-90 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic sliding tabs */}
        <div className="flex items-center gap-2 px-6 py-2 border-b border-slate-100 dark:border-slate-800/50 flex-shrink-0 no-print compare-tabs z-10 bg-white/20 dark:bg-slate-900/20">
          <div className="flex items-center gap-1 p-0.5 bg-slate-150/50 dark:bg-slate-950/40 rounded-lg border border-slate-200/20 dark:border-slate-800/20 shadow-inner">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-1.5 rounded-lg text-[11px] font-black tracking-wide uppercase transition-all duration-300 cursor-pointer ${activeTab === tab
                    ? 'bg-white dark:bg-slate-800 text-[#ccab59] shadow-sm scale-[1.02]'
                    : 'text-slate-400 dark:text-slate-550 hover:text-slate-650 dark:hover:text-slate-300'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area for Screen */}
        <div className="flex-1 overflow-auto py-2 no-print custom-scrollbar">
          {activeTab === 'Table' && <TableTab projects={normalizedProjects} />}
          {activeTab === 'Radar' && <RadarTab projects={normalizedProjects} />}
          {activeTab === 'Scoring' && <ScoringTab projects={normalizedProjects} weights={weights} setWeights={setWeights} />}
          {activeTab === 'Export' && <ExportTab projects={normalizedProjects} />}
        </div>
      </div>

      {/* Dedicated Print View (Hidden on screen) */}
      <div className="hidden-print-v">
        <ComparisonPrintView projects={normalizedProjects} weights={weights} />
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .hidden-print-v { display: none; }
        
        /* Premium custom scrollbar styling */
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.2);
          border-radius: 99px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.4);
        }

        /* Modal entry transition */
        .animate-modal-up {
          animation: modal-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes modal-up {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media print {
          /* Hide everything except our dedicated print view */
          body > *:not(.compare-modal-portal) { display: none !important; }
          .screen-only-modal, .no-print { display: none !important; }
          
          .compare-modal-portal { 
            position: static !important; 
            display: block !important; 
            background: white !important;
            width: 100% !important;
          }
          
          .hidden-print-v { display: block !important; }
          .print-only-view { display: block !important; width: 100% !important; }
          .page-break { page-break-before: always; height: 1px; }
          
          /* Visual improvements for print charts */
          .recharts-responsive-container { min-width: 650px !important; min-height: 350px !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}} />
    </div>,
    document.body
  );
};

export default CompareModal;
