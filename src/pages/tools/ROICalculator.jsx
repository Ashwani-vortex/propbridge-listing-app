import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const ROICalculator = ({ onBack }) => {
  const [preset, setPreset] = useState('conservative');
  const [purchasePrice, setPurchasePrice] = useState(1500000);
  const [additionalCosts, setAdditionalCosts] = useState(120000);
  const [annualRent, setAnnualRent] = useState(80000);
  const [appreciation, setAppreciation] = useState(5);
  const [holdingPeriod, setHoldingPeriod] = useState(10);

  const handlePresetSelect = (selected) => {
    setPreset(selected);
    if (selected === 'conservative') {
      setAppreciation(2);
      setAnnualRent(purchasePrice * 0.05); // 5% yield
    } else if (selected === 'standard') {
      setAppreciation(5);
      setAnnualRent(purchasePrice * 0.07); // 7% yield
    } else {
      setAppreciation(8);
      setAnnualRent(purchasePrice * 0.09); // 9% yield
    }
  };

  // Calculations
  const { 
    totalInvested, 
    grossYield, 
    cashOnCash, 
    totalROI, 
    annualROI, 
    netProfit, 
    breakEvenYear, 
    chartData 
  } = useMemo(() => {
    const P = purchasePrice;
    const C = additionalCosts;
    const R = annualRent;
    const A = appreciation / 100;
    const N = holdingPeriod;

    const totalInvested = P + C;
    const grossYield = P > 0 ? (R / P) * 100 : 0;
    const cashOnCash = totalInvested > 0 ? (R / totalInvested) * 100 : 0;

    let breakEvenYear = '> ' + N;
    const chartData = [];
    
    let currentNetProfit = 0;

    for (let year = 0; year <= N; year++) {
      const propertyValue = P * Math.pow(1 + A, year);
      const totalRentCollected = R * year;
      
      const capitalGain = propertyValue - P;
      const profit = capitalGain + totalRentCollected - C;

      if (year > 0 && profit >= 0 && breakEvenYear.startsWith('>')) {
        breakEvenYear = `Year ${year}`;
      }

      chartData.push({
        name: `Y${year}`,
        PropertyValue: Math.round(propertyValue),
        TotalRent: Math.round(totalRentCollected),
        NetProfit: Math.round(profit)
      });

      if (year === N) {
        currentNetProfit = profit;
      }
    }

    const totalROI = totalInvested > 0 ? (currentNetProfit / totalInvested) * 100 : 0;
    const annualROI = N > 0 ? totalROI / N : 0;

    return { 
      totalInvested, 
      grossYield, 
      cashOnCash, 
      totalROI, 
      annualROI, 
      netProfit: currentNetProfit, 
      breakEvenYear, 
      chartData 
    };
  }, [purchasePrice, additionalCosts, annualRent, appreciation, holdingPeriod]);

  const formatCurrency = (val) => {
    if (val >= 1000000) return `AED ${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `AED ${(val / 1000).toFixed(1)}K`;
    return `AED ${val.toFixed(0)}`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111827] border border-white/[0.08] p-3 rounded-xl shadow-xl">
          <p className="text-white font-bold text-[13px] mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 mb-1 last:mb-0">
              <div className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-300 text-[12px]">{entry.name}:</span>
              <span className="text-white font-bold text-[12px]">AED {entry.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-transition">
      <button 
        onClick={onBack}
        className="px-4 py-2 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-gray-900 text-slate-600 dark:text-[#8892a4] text-[13px] font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors mb-5"
      >
        <ArrowLeft size={14} className="text-slate-400 dark:text-[#8892a4]" />
        All Tools
      </button>

      <div className="flex gap-3 justify-between items-start mb-6 flex-wrap">
        <div>
          <h2 className="text-[28px] font-[800] font-serif text-slate-800 dark:text-[#f0f0f0] m-0">
            ROI Calculator
          </h2>
          <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mt-1 mb-0">
            Investment returns with scenario modeling
          </p>
        </div>
        <div className="flex gap-1.5">
          {['conservative', 'standard', 'optimistic'].map(type => (
            <button 
              key={type}
              onClick={() => handlePresetSelect(type)}
              className={`px-4 py-2 rounded-lg text-[12px] capitalize transition-all ${
                preset === type 
                  ? 'border-2 border-[#10b981] bg-[#10b981]/10 text-[#10b981] font-bold' 
                  : 'border border-slate-200 dark:border-white/[0.08] bg-transparent text-slate-600 dark:text-[#8892a4] font-medium hover:border-slate-300 dark:hover:border-white/[0.15]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 mb-6">
        <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Purchase Price (AED)
            </label>
            <input 
              type="number" 
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#10b981]"
            />
          </div>

          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Additional Costs (AED)
            </label>
            <input 
              type="number" 
              value={additionalCosts}
              onChange={(e) => setAdditionalCosts(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#10b981]"
            />
          </div>

          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Expected Annual Rent (AED)
            </label>
            <input 
              type="number" 
              value={annualRent}
              onChange={(e) => setAnnualRent(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#10b981]"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Annual Appreciation
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{appreciation}%</span>
            </div>
            <input 
              type="range" 
              min="0" max="15" step="0.5" 
              value={appreciation}
              onChange={(e) => setAppreciation(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Holding Period
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{holdingPeriod} yrs</span>
            </div>
            <input 
              type="range" 
              min="1" max="30" step="1" 
              value={holdingPeriod}
              onChange={(e) => setHoldingPeriod(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>
        </div>

        <div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div className="p-[16px_18px] rounded-xl bg-[#10b981]/5 border border-[#10b981]/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Total ROI
              </div>
              <div className="text-[22px] font-extrabold text-[#10b981] font-serif">
                {totalROI.toFixed(1)}%
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-[#c9a84c]/5 border border-[#c9a84c]/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Annual ROI
              </div>
              <div className="text-[22px] font-extrabold text-[#c9a84c] font-serif">
                {annualROI.toFixed(1)}%
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-blue-500/5 border border-blue-500/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Cash-on-Cash
              </div>
              <div className="text-[22px] font-extrabold text-blue-500 font-serif">
                {cashOnCash.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div className="p-[16px_18px] rounded-xl bg-amber-500/5 border border-amber-500/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Break-Even
              </div>
              <div className="text-[22px] font-extrabold text-amber-500 font-serif">
                {breakEvenYear}
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-[#10b981]/5 border border-[#10b981]/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Net Profit
              </div>
              <div className="text-[22px] font-extrabold text-[#10b981] font-serif">
                {formatCurrency(netProfit)}
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-purple-500/5 border border-purple-500/10">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Gross Yield
              </div>
              <div className="text-[22px] font-extrabold text-purple-500 font-serif">
                {grossYield.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-6">
              Returns Growth ({preset})
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorProp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#c9a84c" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#c9a84c" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#8892a4' }} 
                    dy={10} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#8892a4' }} 
                    tickFormatter={(val) => `${val / 1000}K`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Legend 
                    verticalAlign="top" 
                    align="center"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '13px', color: '#f0f0f0', paddingBottom: '20px', fontWeight: '600' }}
                  />
                  <Area type="monotone" name="Property Value" dataKey="PropertyValue" stroke="#c9a84c" strokeWidth={2} fillOpacity={1} fill="url(#colorProp)" />
                  <Area type="monotone" name="Cumulative Rent" dataKey="TotalRent" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRent)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ROICalculator;
