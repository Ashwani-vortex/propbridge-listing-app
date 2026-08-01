import React from 'react';

const formatPrice = (p) => {
  if (!p || p === 0) return '-';
  if (p >= 1_000_000) return `AED ${(p / 1_000_000).toFixed(1)}M`;
  return `AED ${p.toLocaleString()}`;
};

const RecentlyViewedBar = ({ items, onClear, onProjectClick }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-6 p-[12px_16px] bg-white/40 dark:bg-[#161b26]/55 backdrop-blur-xl border border-slate-200/50 dark:border-white/[0.06] shadow-sm rounded-2xl flex items-center gap-4 transition-all">
      <div className="text-[11px] font-bold text-[#d4af37] dark:text-[#d4af37] uppercase tracking-wider whitespace-nowrap font-outfit">
        Recently Viewed
      </div>
      
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar flex-1 items-center">
        {items.map((proj) => (
          <div
            key={proj.id}
            onClick={() => onProjectClick(proj)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#0b0e14]/65 border border-slate-200/60 dark:border-white/[0.08] hover:border-[#d4af37]/45 hover:shadow-[0_0_8px_rgba(212,175,55,0.15)] rounded-[10px] cursor-pointer transition-all flex-shrink-0 group"
          >
            <div className="w-8 h-8 rounded-[4px] overflow-hidden bg-slate-100 dark:bg-[#111520]">
              <img
                src={proj.media?.coverImage}
                alt={proj.title}
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=100'; }}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-[600] text-slate-800 dark:text-slate-200 truncate max-w-[120px] transition-colors">
                {proj.title}
              </span>
              <span className="text-[10px] text-[#d4af37] font-bold font-outfit">
                {formatPrice(proj.price)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onClear}
        className="text-[10px] font-bold text-slate-450 dark:text-[#94a3b8] hover:text-[#d4af37] uppercase tracking-wider transition-all cursor-pointer font-outfit"
      >
        Clear
      </button>
    </div>
  );
};

export default RecentlyViewedBar;
