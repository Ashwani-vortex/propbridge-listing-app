import React from 'react';
import { X, ArrowRight, Layers } from 'lucide-react';
import { useProjects } from '../../../context/ProjectContext';

const CompareBar = ({ onCompareNow }) => {
  const { compareList, removeFromCompare, clearCompare } = useProjects();

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] max-w-5xl rounded-[28px] overflow-hidden backdrop-blur-xl bg-white/98 dark:bg-[#111520]/98 border border-slate-200/80 dark:border-white/[0.1] shadow-[0_24px_50px_-12px_rgba(0,0,0,0.3)] dark:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)] animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-8 py-5 relative z-10">
        
        {/* Left: Thumbnail chips & Status info */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 mr-2">
            <div className="w-9 h-9 rounded-xl bg-[#d4af37]/15 text-[#d4af37] flex items-center justify-center">
              <Layers className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider leading-none mb-1 font-outfit">Comparing</span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none font-outfit">{compareList.length} of 4 Projects</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {compareList.map(proj => (
              <div 
                key={proj.id || proj.i} 
                className="group flex items-center gap-2.5 bg-slate-50 dark:bg-[#161b26] pl-1.5 pr-3 py-1.5 rounded-2xl border border-slate-200 dark:border-white/[0.08] shadow-sm hover:border-[#d4af37]/45 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default"
              >
                <img
                  src={proj.media?.coverImage || proj.cv}
                  alt={proj.title || proj.t}
                  className="w-7 h-7 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=100'; }}
                />
                <span className="text-[12px] font-bold text-slate-700 dark:text-slate-200 truncate max-w-[120px] transition-colors">{proj.title || proj.t}</span>
                <button
                  onClick={() => removeFromCompare(proj.id || proj.i)}
                  className="w-5 h-5 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer border-0"
                  title="Remove"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Controls & Call to Action */}
        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 border-slate-100 dark:border-slate-800/40 pt-4 sm:pt-0">
          <button
            onClick={clearCompare}
            className="text-[12px] font-bold text-slate-450 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 uppercase tracking-widest transition-colors cursor-pointer bg-transparent border-0 font-outfit"
          >
            Clear All
          </button>
          
          <button
            onClick={onCompareNow}
            disabled={compareList.length < 2}
            className={`px-6 py-3.5 rounded-2xl text-[13px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all duration-300 border-0 font-outfit ${
              compareList.length < 2
                ? 'bg-slate-150 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa8422] text-black hover:shadow-[0_12px_24px_-8px_rgba(212,175,55,0.4)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
            }`}
          >
            <span>Compare Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

export default CompareBar;
