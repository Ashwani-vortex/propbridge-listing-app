import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, SlidersHorizontal } from 'lucide-react';

const PRICE_CHIPS = [
  { label: 'Under 500K',  min: 0,         max: 500000 },
  { label: '500K–1M',     min: 500000,    max: 1000000 },
  { label: '1M–2M',       min: 1000000,   max: 2000000 },
  { label: '2M–5M',       min: 2000000,   max: 5000000 },
  { label: '5M–10M',      min: 5000000,   max: 10000000 },
  { label: '10M+',        min: 10000000,  max: Infinity },
];
const AREA_CHIPS = [
  { label: 'Studio (<500)',   min: 0,    max: 500 },
  { label: '1BR (500–800)',   min: 500,  max: 800 },
  { label: '2BR (800–1200)',  min: 800,  max: 1200 },
  { label: '3BR+ (1200+)',    min: 1200, max: Infinity },
];
const EMPTY = {
  priceChips: [], priceMin: '', priceMax: '',
  areaChips: [], areaMin: '', areaMax: '',
  beds: [],
  location: '', developer: '',
  propTypes: [],
  status: 'All',
};

// ── Chip helper ──────────────────────────────────────────────
const Chip = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-[8px] border text-[12px] font-[600] transition-all duration-200 cursor-pointer ${
      active
        ? 'bg-brand-primary text-black border-brand-primary'
        : 'bg-transparent border-vw-border text-vw-subtext hover:border-brand-primary hover:text-brand-primary'
    }`}
  >
    {label}
  </button>
);

// ── Section Header ───────────────────────────────────────────
const Section = ({ title, children }) => (
  <div className="mb-7 transition-colors">
    <h3 className="text-[13px] font-[800] text-vw-text mb-3 uppercase tracking-wide transition-colors">{title}</h3>
    {children}
  </div>
);

// ── Dropdown ─────────────────────────────────────────────────
const Dropdown = ({ value, onChange, options, placeholder }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-2.5 bg-transparent border border-vw-border rounded-[8px] text-[13px] text-vw-text focus:outline-none focus:border-brand-primary appearance-none cursor-pointer transition-colors"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
    >
      <option value="" className="bg-white dark:bg-[#161b26] text-slate-800 dark:text-[#f8fafc]">{placeholder}</option>
      {options.map(o => <option key={o} value={o} className="bg-white dark:bg-[#161b26] text-slate-800 dark:text-[#f8fafc]">{o}</option>)}
    </select>
  </div>
);

// EMPTY is defined above

const AdvancedFiltersDrawer = ({ open, onClose, onApply, filterOptions = {}, currentFilters }) => {
  const [f, setF] = useState(EMPTY);

  const developers = useMemo(() => {
    return (filterOptions.developers || [])
      .map(d => typeof d === 'string' ? d : d.name)
      .filter(Boolean)
      .sort();
  }, [filterOptions.developers]);

  const areas = useMemo(() => {
    return (filterOptions.communities || [])
      .map(c => typeof c === 'string' ? c : c.name)
      .filter(Boolean)
      .sort();
  }, [filterOptions.communities]);

  const bedOptions = useMemo(() => {
    const range = filterOptions.bedroom_range || { min: 0, max: 6 };
    const options = [];
    for (let i = range.min; i <= Math.min(range.max, 6); i++) {
      options.push(i === 0 ? 'Studio' : String(i));
    }
    if (range.max > 6) {
      options.push('7+');
    }
    return options.length > 0 ? options : ['Studio', '1', '2', '3', '4', '5+'];
  }, [filterOptions.bedroom_range]);

  const propTypes = useMemo(() => {
    const rawTypes = filterOptions.project_types || filterOptions.project_type || [];
    if (rawTypes.length === 0) {
      return ['Apartments', 'Villas', 'Townhouses', 'Penthouses', 'Hotel Apartments', 'Duplexes', 'Commercial'];
    }
    return rawTypes.map(t => {
      const name = typeof t === 'string' ? t : (t.name || t.label || t.value || '');
      return name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }).filter(Boolean);
  }, [filterOptions.project_types, filterOptions.project_type]);

  const statusOptions = useMemo(() => {
    const rawStatuses = filterOptions.completion_statuses || filterOptions.completion_status || [];
    if (rawStatuses.length === 0) {
      return ['All', 'Under Construction', 'Completed'];
    }
    return ['All', ...rawStatuses.map(s => {
      const name = typeof s === 'string' ? s : (s.name || s.label || s.value || '');
      return name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }).filter(Boolean)];
  }, [filterOptions.completion_statuses, filterOptions.completion_status]);

  useEffect(() => {
    if (open) {
      setF(currentFilters || EMPTY);
    }
  }, [open, currentFilters]);

  const handlePriceChipClick = (c) => {
    const isAlreadySelected = f.priceChips.includes(c.label);
    const nextChips = isAlreadySelected
      ? f.priceChips.filter(x => x !== c.label)
      : [...f.priceChips, c.label];
    
    let min = '';
    let max = '';
    if (nextChips.length > 0) {
      const selected = PRICE_CHIPS.filter(chip => nextChips.includes(chip.label));
      min = String(Math.min(...selected.map(item => item.min)));
      const maxVals = selected.map(item => item.max);
      max = maxVals.includes(Infinity) ? '' : String(Math.max(...maxVals));
    }
    
    setF(prev => ({
      ...prev,
      priceChips: nextChips,
      priceMin: min,
      priceMax: max
    }));
  };

  const handleAreaChipClick = (c) => {
    const isAlreadySelected = f.areaChips.includes(c.label);
    const nextChips = isAlreadySelected
      ? f.areaChips.filter(x => x !== c.label)
      : [...f.areaChips, c.label];
    
    let min = '';
    let max = '';
    if (nextChips.length > 0) {
      const selected = AREA_CHIPS.filter(chip => nextChips.includes(chip.label));
      min = String(Math.min(...selected.map(item => item.min)));
      const maxVals = selected.map(item => item.max);
      max = maxVals.includes(Infinity) ? '' : String(Math.max(...maxVals));
    }
    
    setF(prev => ({
      ...prev,
      areaChips: nextChips,
      areaMin: min,
      areaMax: max
    }));
  };

  const toggle = (key, val) =>
    setF(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(x => x !== val) : [...prev[key], val],
    }));

  const set = (key, val) => setF(prev => ({ ...prev, [key]: val }));

  const reset = () => {
    setF(EMPTY);
    onApply(EMPTY);
    onClose();
  };

  const apply = () => {
    onApply(f);
    onClose();
  };

  const drawerContent = (
    <>
      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 left-0 h-screen z-50 w-[280px] sm:w-[320px] bg-vw-bg border-r border-vw-border shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-6 pb-4 border-b border-vw-border flex-shrink-0 transition-colors">
          <div>
            <h2 className="text-[18px] font-[800] text-vw-text flex items-center gap-2 transition-colors">
              <SlidersHorizontal className="w-4 h-4 text-brand-primary" /> Advanced Filters
            </h2>
            <p className="text-[12px] text-vw-subtext mt-1 transition-colors">Refine your search</p>
          </div>
          <button onClick={onClose} className="text-vw-subtext hover:text-vw-text mt-1 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 transition-colors">

          {/* Price Range */}
          <Section title="Price Range (AED)">
            <div className="flex flex-wrap gap-2 mb-3">
              {PRICE_CHIPS.map(c => (
                <Chip key={c.label} label={c.label} active={f.priceChips.includes(c.label)} onClick={() => handlePriceChipClick(c)} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min" value={f.priceMin} onChange={e => set('priceMin', e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-vw-border text-[13px] bg-transparent text-vw-text focus:outline-none focus:border-brand-primary transition-colors" />
              <input type="number" placeholder="Max" value={f.priceMax} onChange={e => set('priceMax', e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-vw-border text-[13px] bg-transparent text-vw-text focus:outline-none focus:border-brand-primary transition-colors" />
            </div>
          </Section>

          {/* Area sqft */}
          <Section title="Area (sqft)">
            <div className="flex flex-wrap gap-2 mb-3">
              {AREA_CHIPS.map(c => (
                <Chip key={c.label} label={c.label} active={f.areaChips.includes(c.label)} onClick={() => handleAreaChipClick(c)} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min sqft" value={f.areaMin} onChange={e => set('areaMin', e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-vw-border text-[13px] bg-transparent text-vw-text focus:outline-none focus:border-brand-primary transition-colors" />
              <input type="number" placeholder="Max sqft" value={f.areaMax} onChange={e => set('areaMax', e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-vw-border text-[13px] bg-transparent text-vw-text focus:outline-none focus:border-brand-primary transition-colors" />
            </div>
          </Section>

          {/* Bedrooms */}
          <Section title="Bedrooms">
            <div className="flex flex-wrap gap-2">
              {bedOptions.map(b => (
                <Chip key={b} label={b} active={f.beds.includes(b)} onClick={() => toggle('beds', b)} />
              ))}
            </div>
          </Section>

          {/* Location */}
          <Section title="Location">
            <Dropdown value={f.location} onChange={v => set('location', v)} options={areas} placeholder="Select Areas" />
          </Section>

          {/* Developer */}
          <Section title="Developer">
            <Dropdown value={f.developer} onChange={v => set('developer', v)} options={developers} placeholder="Select Developers" />
          </Section>

          {/* Property Type */}
          <Section title="Property Type">
            <div className="flex flex-wrap gap-2">
              {propTypes.map(t => (
                <Chip key={t} label={t} active={f.propTypes.includes(t)} onClick={() => toggle('propTypes', t)} />
              ))}
            </div>
          </Section>

          {/* Completion Status */}
          <Section title="Completion Status">
            <div className="flex flex-wrap gap-2">
              {statusOptions.map(s => (
                <Chip key={s} label={s} active={f.status === s} onClick={() => set('status', s)} />
              ))}
            </div>
          </Section>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-3 px-5 py-5 border-t border-vw-border flex-shrink-0 bg-vw-bg transition-colors">
          <button
            onClick={apply}
            className="flex-1 py-3 bg-brand-primary text-black rounded-[8px] font-[800] text-[13px] hover:opacity-90 transition-all cursor-pointer"
          >
            Apply Filters
          </button>
          <button
            onClick={reset}
            className="py-3 px-4 border border-vw-border text-brand-primary rounded-[8px] font-[700] text-[13px] hover:bg-brand-primary/10 transition-all cursor-pointer"
          >
            Reset All
          </button>
        </div>
      </div>
    </>
  );

  return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : null;
};

export default AdvancedFiltersDrawer;
