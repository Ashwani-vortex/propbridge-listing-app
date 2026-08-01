import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const CustomSelect = ({ value, onChange, options, placeholder = 'Select...', disabled = false, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedOption = options.find(opt => String(opt.value) === String(value));
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0a0d18] px-3 py-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200 outline-none transition-all ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-[#c9a84c]/50'
        } ${isOpen ? 'ring-2 ring-[#c9a84c]/30 border-[#c9a84c]/50' : ''}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-[100] mt-1 w-full max-h-[250px] overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101624] shadow-xl py-1 custom-scrollbar">
          {placeholder && (
            <div
              className={`px-3 py-2 text-[13px] font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-[#151b2d] transition-colors ${
                !value ? 'text-[#c9a84c] bg-slate-50 dark:bg-[#151b2d]' : 'text-slate-600 dark:text-slate-300'
              }`}
              onClick={() => {
                onChange('');
                setIsOpen(false);
              }}
            >
              <div className="flex items-center justify-between">
                <span className="truncate">{placeholder}</span>
                {!value && <Check size={14} />}
              </div>
            </div>
          )}
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <div
                key={opt.value}
                className={`px-3 py-2 text-[13px] font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-[#151b2d] transition-colors ${
                  isSelected ? 'text-[#c9a84c] bg-[#c9a84c]/5 dark:bg-[#c9a84c]/10' : 'text-slate-600 dark:text-slate-300'
                }`}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check size={14} />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
