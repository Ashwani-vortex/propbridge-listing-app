import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, X, BarChart3, Calculator, ShieldCheck, Building2, AlertTriangle, CheckCircle2, Home, BadgeDollarSign, CalendarDays, UserRound, Settings2, Info, Map, Palmtree, Camera, FileText, Scale } from 'lucide-react';
import { useProjects } from '../../context/ProjectContext';
import TableTab from '../../components/features/projects/compare/TableTab';
import RadarTab from '../../components/features/projects/compare/RadarTab';
import ScoringTab from '../../components/features/projects/compare/ScoringTab';
import ExportTab from '../../components/features/projects/compare/ExportTab';
import ComparisonPrintView from '../../components/features/projects/compare/ComparisonPrintView';

const TABS = ['Table', 'Radar', 'Scoring', 'Export'];

const ProjectComparePage = () => {
  const navigate = useNavigate();
  const { compareList, loadingProjects, removeFromCompare, clearCompare } = useProjects();

  // Synchronize URL with active compareList when it changes
  useEffect(() => {
    if (loadingProjects) return;
    const ids = compareList.map(p => p.id || p.i).join(',');
    const currentParam = new URLSearchParams(window.location.search).get('compare');
    if (ids !== currentParam) {
      if (ids) {
        navigate(`/projects/compare?compare=${ids}`, { replace: true });
      } else {
        navigate(`/projects/compare`, { replace: true });
      }
    }
  }, [compareList, loadingProjects, navigate]);
  const [activeTab, setActiveTab] = useState('Table');
  const [weights, setWeights] = useState({
    Price: 5,
    Location: 5,
    Size: 5,
    Yield: 5,
    Developer: 5
  });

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

  if (loadingProjects) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] bg-[#f5f2eb] dark:bg-[#0a0e1a]">
        <div className="w-12 h-12 border-4 border-[#c9a84c]/20 border-t-[#c9a84c] rounded-full animate-spin mb-4" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Comparison Data...</p>
      </div>
    );
  }

  if (normalizedProjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] bg-[#f5f2eb] dark:bg-[#0a0e1a] text-center p-6">
        <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-full text-amber-500 mb-4 border border-amber-200/20">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-[20px] font-black text-slate-900 dark:text-white mb-2">No Projects Selected</h2>
        <p className="text-slate-400 mb-8 max-w-sm text-[13px] font-medium leading-relaxed">Choose up to 4 projects from the catalog to run side-by-side analytical comparisons.</p>
        <button 
          onClick={() => navigate('/projects')}
          className="px-8 py-3 bg-[#c9a84c] text-white rounded-xl font-bold text-[14px] hover:opacity-90 active:scale-95 transition-all shadow-none"
        >
          Back to Projects Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f2eb] dark:bg-[#0a0e1a] pb-10 transition-colors duration-300 font-['DM_Sans',_sans-serif]">
      <div className="max-w-[1400px] mx-auto px-4 pt-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sticky top-0 bg-[#f5f2eb]/80 dark:bg-[#0a0e1a]/80 backdrop-blur-md z-15 py-2 no-print border-b border-black/5 dark:border-white/5">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/projects')}
              className="flex items-center gap-1.5 text-[#c9a84c] font-black text-[14px] hover:opacity-80 transition-opacity"
            >
              <ChevronLeft size={18} />
              Back to Projects
            </button>
            <div>
              <h1 className="text-[22px] font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                Project Comparison <span className="text-[#c9a84c] text-[10px] font-medium leading-none px-2 py-0.5 rounded bg-[#c9a84c]/10">Intelligence Suite</span>
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-bold mt-0.5">VortexWeb Developer Benchmarks · {normalizedProjects.length} Selected Items</p>
            </div>
          </div>

          {/* Dynamic sliding tabs */}
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#12161f] rounded-xl border border-black/5 dark:border-white/10 shadow-sm">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 rounded-lg text-[11px] font-black tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  activeTab === tab
                    ? 'bg-[#c9a84c] text-white shadow-md'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-650 dark:hover:text-slate-350'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Active Comparison Items Sub-header / Chips */}
        <div className="flex flex-wrap items-center gap-2 mb-6 bg-white/40 dark:bg-slate-900/30 p-3 rounded-2xl border border-black/5 dark:border-white/5 no-print">
          <span className="text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-wider mr-2">Active Items:</span>
          {normalizedProjects.map(proj => (
            <div 
              key={proj.id || proj.i} 
              className="group flex items-center gap-2 bg-white dark:bg-[#12161f] pl-1 pr-2 py-1 rounded-xl border border-black/5 dark:border-white/10 shadow-sm hover:border-[#c9a84c]/50 transition-all duration-300"
            >
              <img
                src={proj.media?.coverImage || proj.cv}
                alt={proj.title || proj.t}
                className="w-6 h-6 rounded-lg object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=100'; }}
              />
              <span className="text-[11px] font-bold text-slate-750 dark:text-slate-200 truncate max-w-[150px]">{proj.title || proj.t}</span>
              <button
                onClick={() => removeFromCompare(proj.id || proj.i)}
                className="w-4 h-4 rounded flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                title="Remove from comparison"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          {compareList.length > 0 && (
            <button
              onClick={clearCompare}
              className="ml-auto text-[10px] font-black text-slate-400 dark:text-slate-500 hover:text-red-500 transition-colors uppercase tracking-widest px-2 py-1"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="bg-white dark:bg-[#101624] border border-black/10 dark:border-white/10 rounded-2xl p-6 shadow-sm no-print relative overflow-hidden">
          {/* Ambient decorative glow mesh */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#c9a84c]/5 via-transparent to-transparent -rotate-45 translate-x-32 -translate-y-32 rounded-full pointer-events-none" />
          
          <div className="relative z-10">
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

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .hidden-print-v { display: none; }
        
        @media print {
          body > *:not(.min-h-screen) { display: none !important; }
          .no-print { display: none !important; }
          
          .hidden-print-v { display: block !important; }
          .print-only-view { display: block !important; width: 100% !important; }
          .page-break { page-break-before: always; height: 1px; }
          
          .recharts-responsive-container { min-width: 650px !important; min-height: 350px !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}} />
    </div>
  );
};

export default ProjectComparePage;
