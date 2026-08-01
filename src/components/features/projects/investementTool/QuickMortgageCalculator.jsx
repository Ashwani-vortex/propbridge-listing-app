import React, { useState } from 'react';
import { Loader2, Percent, Calendar, DollarSign } from 'lucide-react';
import { useMortgageBenchmarksQuery } from '../../../../hooks/queries/useInvestmentQueries';

const QuickMortgageCalculator = () => {
  const [params, setParams] = useState({
    interest_rate: 4.5,
    tenure: 25,
    down_payment_pct: 20
  });

  const { data, isLoading, isFetching } = useMortgageBenchmarksQuery(params);
  const benchmarkData = data?.data || [];

  const handleSliderChange = (key, value) => {
    setParams(p => ({ ...p, [key]: Number(value) }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-4 sm:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 font-sans transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Grid */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-100 dark:border-white/5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quick Mortgage Calculator</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">Adjust interest parameters below to compute upfront and monthly benchmarks.</p>
          </div>

          {/* Dynamic Inputs Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/20 p-4 rounded-xl border border-slate-200/40 dark:border-white/5 w-full lg:w-auto">
            {/* 1. Interest Rate Slider */}
            <div className="flex flex-col gap-1.5 w-full">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Percent size={10} /> Interest Rate ({params.interest_rate}%)
              </span>
              <input 
                type="range"
                min="0"
                max="12"
                step="0.1"
                value={params.interest_rate}
                onChange={(e) => handleSliderChange('interest_rate', e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#C5A048]"
              />
            </div>

            {/* 2. Tenure Slider */}
            <div className="flex flex-col gap-1.5 w-full">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Calendar size={10} /> Tenure ({params.tenure} yrs)
              </span>
              <input 
                type="range"
                min="5"
                max="30"
                step="1"
                value={params.tenure}
                onChange={(e) => handleSliderChange('tenure', e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#C5A048]"
              />
            </div>

            {/* 3. Down Payment Slider */}
            <div className="flex flex-col gap-1.5 w-full">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <DollarSign size={10} /> Down Payment ({params.down_payment_pct}%)
              </span>
              <input 
                type="range"
                min="10"
                max="50"
                step="5"
                value={params.down_payment_pct}
                onChange={(e) => handleSliderChange('down_payment_pct', e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#C5A048]"
              />
            </div>
          </div>
        </div>
        
        {/* Benchmarks Grid Container */}
        <div className="relative min-h-[180px]">
          {(isLoading || isFetching) && (
            <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 z-10 flex items-center justify-center rounded-xl">
              <div className="flex items-center gap-2 text-[#C5A048]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-xs font-bold uppercase tracking-wider">Recalculating EMI...</span>
              </div>
            </div>
          )}

          {benchmarkData.length === 0 ? (
            <div className="py-16 text-center text-slate-400 font-medium text-sm">
              Failed to load mortgage payment tiers.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {benchmarkData.map((item, index) => (
                <div 
                  key={index} 
                  className="w-full bg-[#FFFCF5] dark:bg-slate-800/30 border border-[#F5EEDC] dark:border-white/5 rounded-xl p-6 text-center transition-all hover:shadow-md hover:border-[#ccab59]/30"
                >
                  <p className="text-[13px] text-gray-400 dark:text-slate-500 font-bold mb-2">
                    AED {item.price} Property
                  </p>
                  
                  <h3 className="text-[22px] font-black text-[#C5A048] dark:text-amber-400 mb-1">
                    AED {item.monthly}
                  </h3>
                  
                  <p className="text-[10px] text-gray-400 dark:text-slate-500 mb-4 font-semibold tracking-tight">
                    per month ({params.down_payment_pct}% down, {params.tenure}yr)
                  </p>
                  
                  <div className="space-y-1.5 pt-3 border-t border-[#F5EEDC]/60 dark:border-white/5">
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 font-semibold flex justify-between">
                      <span className="opacity-80">Down:</span> 
                      <span className="font-bold text-slate-800 dark:text-slate-200">AED {item.down}</span>
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 font-semibold flex justify-between">
                      <span className="opacity-80">DLD 4%:</span> 
                      <span className="font-bold text-slate-800 dark:text-slate-200">AED {item.dld}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-[11px] text-gray-400 dark:text-slate-500 italic mt-4 font-medium">
          * Based on dynamic compounding interest parameters. standard upfront calculations assume Agent 2% + DLD transfer fees.
        </p>
      </div>
    </div>
  );
};

export default QuickMortgageCalculator;