  import React from 'react';
import { Card } from '../../../../ui/Card';

export function MortgageEstimatorCard({ price }) {
  const baseMortgage = price ? Math.round((price * 0.8) * 0.045 / 12) : 25000;
  const downAmt20 = price ? `Down: AED ${(price * 0.2).toLocaleString()}` : '20% Down Payment';
  const downAmt25 = price ? `Down: AED ${(price * 0.25).toLocaleString()}` : '25% Down Payment';

  const estimators = [
    { 
      down: '20% Down', 
      years: '20yr', 
      label: 'Bronze Tier',
      monthly: `AED ${(baseMortgage * 1.2).toLocaleString()}/mo`, 
      downAmt: downAmt20, 
      color: 'text-amber-700 dark:text-amber-400', 
      bg: 'bg-amber-500/[0.03] dark:bg-amber-500/[0.02]', 
      border: 'border-amber-500/10 dark:border-amber-500/15',
      hover: 'hover:border-amber-500/30'
    },
    { 
      down: '20% Down', 
      years: '25yr', 
      label: 'Silver Tier',
      monthly: `AED ${baseMortgage.toLocaleString()}/mo`, 
      downAmt: downAmt20, 
      color: 'text-slate-700 dark:text-slate-300', 
      bg: 'bg-slate-500/[0.03] dark:bg-slate-500/[0.02]', 
      border: 'border-slate-500/10 dark:border-slate-500/15',
      hover: 'hover:border-slate-400/30'
    },
    { 
      down: '25% Down', 
      years: '25yr', 
      label: 'Gold Tier (Optimal)',
      monthly: `AED ${(baseMortgage * 0.9).toLocaleString()}/mo`, 
      downAmt: downAmt25, 
      color: 'text-[#d4af37] dark:text-[#e5c158]', 
      bg: 'bg-[#d4af37]/[0.03] dark:bg-[#d4af37]/[0.02]', 
      border: 'border-[#d4af37]/15 dark:border-[#d4af37]/20',
      hover: 'hover:border-[#d4af37]/45 hover:shadow-[0_0_15px_rgba(212,175,55,0.06)]'
    }
  ];

  return (
    <Card className="p-6 md:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.25)] border-[#ece7d9] dark:border-slate-800">
      <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#ece7d9]/40 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className="text-[#d4af37] text-md font-bold select-none">✦</span>
          <h3 className="font-outfit text-xs font-bold text-slate-850 dark:text-slate-100 uppercase tracking-wider">
            Mortgage Estimator
          </h3>
        </div>
        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-slate-500/5 dark:bg-white/5 px-2.5 py-1 rounded-full border border-slate-200/50 dark:border-white/5 uppercase tracking-wider">
          Indicative 4.5% Rate
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
        {estimators.map((est, i) => (
          <div 
            key={i} 
            className={`rounded-xl p-4 border flex flex-row sm:flex-col lg:flex-row items-center sm:items-center lg:items-center justify-between sm:justify-center lg:justify-between gap-3 transition-all duration-300 hover:-translate-y-0.5 cursor-default ${est.bg} ${est.border} ${est.hover}`}
          >
            <div className="flex flex-col text-left sm:text-center lg:text-left">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-wider mb-0.5">
                {est.label}
              </span>
              <span className="text-xs font-bold text-slate-650 dark:text-slate-300">
                {est.down} · {est.years}
              </span>
            </div>
            
            <div className="flex flex-col text-right sm:text-center lg:text-right">
              <span className={`text-[16px] font-extrabold ${est.color} tracking-tight font-outfit`}>
                {est.monthly}
              </span>
              <span className="text-[10px] text-slate-405 dark:text-slate-500 font-medium">
                {est.downAmt}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex items-center justify-between mt-5 pt-3 border-t border-[#ece7d9]/40 dark:border-white/[0.06]">
        <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
          *Calculations are for illustrative purposes only.
        </p>
      </div>
    </Card>
  );
}
