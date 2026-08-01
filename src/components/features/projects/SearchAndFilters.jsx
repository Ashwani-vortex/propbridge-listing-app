import React, { useMemo, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import AdvancedFiltersDrawer from './AdvancedFiltersDrawer';

const SearchAndFilters = ({ searchQuery, setSearchQuery, filters, setFilters, filterOptions = {} }) => {
  const [showDrawer, setShowDrawer] = useState(false);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleAdvancedApply = (advFilters) => {
    setFilters((prev) => ({ ...prev, advanced: advFilters }));
  };

  const hasAdvanced = filters.advanced && Object.values(filters.advanced).some(v =>
    Array.isArray(v) ? v.length > 0 : (v !== '' && v !== 'All')
  );

  const quickFilterOptions = useMemo(() => {
    const projectTypes = (filterOptions.project_types || []).map((x) => {
      const val = typeof x === 'string' ? x : (x.value ?? x.id ?? '');
      const label = typeof x === 'string' ? x : (x.label ?? x.value ?? '');
      return { 
        value: val, 
        label: label.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') 
      };
    });

    const completionStatuses = (filterOptions.completion_statuses || []).map((x) => {
      const val = typeof x === 'string' ? x : (x.value ?? x.id ?? '');
      const label = typeof x === 'string' ? x : (x.label ?? x.value ?? '');
      return { 
        value: val, 
        label: label.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') 
      };
    });

    const developers = (filterOptions.developers || []).map((x) => {
      if (typeof x === 'string') return { value: x, label: x };
      const id = x.id ?? x.developer_id ?? x.value ?? '';
      const name = x.name ?? x.label ?? '';
      return {
        value: String(id || name),
        label: `${name || id}${x.count !== undefined ? ` (${x.count})` : ''}`
      };
    });

    const communities = (filterOptions.communities || []).map((x) => {
      if (typeof x === 'string') return { value: x, label: x };
      const name = x.name ?? x.value ?? x.label ?? '';
      return {
        value: String(name),
        label: `${name}${x.count !== undefined ? ` (${x.count})` : ''}`
      };
    });

    const bedroomRange = filterOptions.bedroom_range || { min: 0, max: 6 };
    const bedOptions = [];
    for (let i = bedroomRange.min; i <= Math.min(bedroomRange.max, 6); i += 1) {
      bedOptions.push({ value: String(i), label: i === 0 ? 'Studio' : String(i) });
    }
    if ((bedroomRange.max || 0) > 6) bedOptions.push({ value: '7+', label: '7+' });

    return [
      { key: 'type', label: 'All Types', options: projectTypes },
      { key: 'status', label: 'All Status', options: completionStatuses },
      { key: 'beds', label: 'All Beds', options: bedOptions },
      { key: 'developer', label: 'All Developers', options: developers },
      { key: 'area', label: 'All Areas', options: communities },
    ];
  }, [filterOptions]);

  return (
    <>
      <AdvancedFiltersDrawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        onApply={handleAdvancedApply}
        filterOptions={filterOptions}
        currentFilters={filters.advanced}
      />

      <div className="flex flex-col gap-4">
        {/* Search Row */}
        <div className="flex gap-[12px] flex-wrap items-center">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-[12px] top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-[#94a3b8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, developers, areas..."
              className="w-full pl-[36px] pr-[12px] py-[11px] rounded-xl border border-slate-200/60 dark:border-white/[0.08] bg-transparent text-slate-800 dark:text-[#f8fafc] text-[13px] outline-none transition-all focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]/20 placeholder:text-slate-450 dark:placeholder:text-[#64748b] shadow-sm font-medium"
            />
          </div>
          
          <button
            onClick={() => setShowDrawer(true)}
            className={`flex items-center gap-[6px] px-5 py-[11px] rounded-xl border text-[13px] font-bold transition-all duration-300 cursor-pointer hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shadow-sm ${
              hasAdvanced
                ? 'bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#aa8422] text-black border-transparent shadow-[0_0_15px_rgba(212,175,55,0.35)]'
                : 'bg-transparent text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-white/10 hover:border-[#d4af37]/50 hover:text-[#d4af37] hover:shadow-[0_0_10px_rgba(212,175,55,0.1)]'
            }`}
          >
            <Filter className={`w-[14px] h-[14px] ${hasAdvanced ? 'text-black' : 'text-slate-400 dark:text-[#94a3b8]'}`} />
            Filters
            {hasAdvanced && (
              <span className="w-4 h-4 bg-black/20 rounded-full text-[10px] flex items-center justify-center font-bold">
                ✓
              </span>
            )}
          </button>
        </div>

        {/* Quick Filter Dropdowns Row */}
        <div className="flex flex-wrap gap-2.5 items-center">
          {quickFilterOptions.map((f) => (
            <select
              key={f.key}
              value={filters[f.key] || ''}
              onChange={(e) => handleFilterChange(f.key, e.target.value)}
              className="px-[12px] py-[9px] rounded-xl border border-slate-200/60 dark:border-white/[0.08] bg-transparent text-slate-700 dark:text-slate-300 text-[12px] outline-none cursor-pointer hover:border-[#d4af37]/45 focus:border-[#d4af37] transition-all max-w-[180px] shadow-sm font-medium"
            >
              <option value="" className="bg-white dark:bg-[#161b26] text-slate-800 dark:text-[#f8fafc]">{f.label}</option>
              {f.options.map((opt) => (
                <option 
                  key={typeof opt === 'string' ? opt : opt.value} 
                  value={typeof opt === 'string' ? opt : opt.value}
                  className="bg-white dark:bg-[#161b26] text-slate-800 dark:text-[#f8fafc]"
                >
                  {typeof opt === 'string' ? opt : opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>
    </>
  );
};

export default SearchAndFilters;
