import React from 'react';

const sortOptions = [
  { value: 'default', label: 'Default Sort' },
  { value: 'hot', label: 'Investment Score' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'yield', label: 'Highest Yield' },
  { value: 'newest', label: 'Newest' },
  { value: 'units', label: 'Most Units' },
  { value: 'dld', label: 'DLD Volume' },
  { value: 'name-asc', label: 'Name A-Z' },
  { value: 'completion', label: 'Completion %' },
  { value: 'developer', label: 'Developer' },
  { value: 'price-sqft', label: 'Price/sqft' },
  { value: 'handover-soon', label: 'Handover Soon' },
];

const SortAndViewBar = ({
  activeSort, setActiveSort,
  viewMode, setViewMode,
  totalShowing = 0,
}) => {
  return (
    <div className="flex gap-2 justify-between items-center mb-4 transition-colors">
      <div className="flex gap-[8px] items-center">
        <span className="text-[12px] text-slate-500 dark:text-[#94a3b8] font-medium font-outfit">
          Showing <strong className="text-slate-800 dark:text-[#f8fafc] font-bold">{totalShowing.toLocaleString()}</strong> premium projects
        </span>
        <select 
          value={activeSort}
          onChange={(e) => setActiveSort(e.target.value)}
          className="px-[12px] py-[8px] rounded-xl border border-slate-200/60 dark:border-white/[0.08] bg-transparent text-slate-700 dark:text-slate-300 text-[12px] outline-none cursor-pointer hover:border-[#d4af37]/45 focus:border-[#d4af37] transition-all shadow-sm font-semibold font-outfit"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#161b26] text-slate-800 dark:text-[#f8fafc]">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-1.5">
        {['grid', 'list', 'map'].map((mode) => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className={`px-4 py-[7px] rounded-xl border text-[11px] font-bold cursor-pointer transition-all duration-300 capitalize hover:scale-[1.03] active:scale-[0.97] shadow-sm ${
              viewMode === mode
                ? 'border-[#d4af37]/45 bg-[#d4af37]/10 text-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.15)] font-black'
                : 'border-slate-200/60 dark:border-white/[0.08] bg-transparent text-slate-455 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 hover:bg-[#d4af37]/10 dark:hover:bg-[#d4af37]/10'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SortAndViewBar;
