import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const RentVsBuyAnalyzer = ({ onBack }) => {
  const [purchasePrice, setPurchasePrice] = useState(1500000);
  const [monthlyRent, setMonthlyRent] = useState(8000);
  const [downPayment, setDownPayment] = useState(20);
  const [mortgageRate, setMortgageRate] = useState(4.5);
  const [analysisPeriod, setAnalysisPeriod] = useState(15);

  // Calculations
  const { 
    monthlyMortgage, 
    monthlyMaintenance, 
    breakEvenYear, 
    equityAtEnd, 
    chartData 
  } = useMemo(() => {
    const P = purchasePrice;
    const dpAmount = P * (downPayment / 100);
    const loanAmount = P - dpAmount;
    
    // Constants for estimation
    const annualRentIncrease = 0.03; // 3% annual rent hike
    const annualAppreciation = 0.03; // 3% property appreciation
    const annualMaintenanceRate = 0.015; // 1.5% maintenance fee
    const closingCostsRate = 0.065; // ~6.5% closing costs
    const loanTermYears = 25; // Standard 25 yr loan

    const r = (mortgageRate / 100) / 12;
    const n = loanTermYears * 12;
    
    let EMI = 0;
    if (r > 0 && n > 0) {
      EMI = loanAmount * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    }

    const monthlyMaintenance = (P * annualMaintenanceRate) / 12;
    const closingCosts = P * closingCostsRate;

    const chartData = [];
    let cumulativeRent = 0;
    let balance = loanAmount;
    let cumulativeInterest = 0;
    let cumulativeMaintenance = 0;
    
    let currentMonthlyRent = monthlyRent;
    let breakEvenFound = null;

    for (let year = 0; year <= analysisPeriod; year++) {
      if (year === 0) {
        chartData.push({
          name: 'Y0',
          RentCost: 0,
          BuyCost: Math.round(closingCosts)
        });
        continue;
      }

      // Rent side
      for (let m = 0; m < 12; m++) {
        cumulativeRent += currentMonthlyRent;
      }
      currentMonthlyRent *= (1 + annualRentIncrease); // increase rent every year

      // Buy side
      let yearInterest = 0;
      let yearPrincipal = 0;
      for (let m = 0; m < 12; m++) {
        if (balance > 0) {
          const interestForMonth = balance * r;
          const principalForMonth = EMI - interestForMonth;
          yearInterest += interestForMonth;
          yearPrincipal += principalForMonth;
          balance -= principalForMonth;
        }
      }
      
      cumulativeInterest += yearInterest;
      cumulativeMaintenance += P * annualMaintenanceRate;
      
      const propertyValue = P * Math.pow(1 + annualAppreciation, year);
      const appreciation = propertyValue - P;
      
      // Sunk Cost of Buying = Closing Costs + Interest + Maintenance - Capital Appreciation
      const sunkCostBuy = closingCosts + cumulativeInterest + cumulativeMaintenance - appreciation;
      
      if (breakEvenFound === null && sunkCostBuy < cumulativeRent) {
        breakEvenFound = year;
      }

      chartData.push({
        name: `Y${year}`,
        RentCost: Math.round(cumulativeRent),
        BuyCost: Math.round(sunkCostBuy)
      });
    }

    // Equity at end = Downpayment + Total Principal Paid + Capital Appreciation
    const endPropertyValue = P * Math.pow(1 + annualAppreciation, analysisPeriod);
    const totalPrincipalPaid = loanAmount - Math.max(0, balance);
    const equityAtEnd = dpAmount + totalPrincipalPaid + (endPropertyValue - P);

    return { 
      monthlyMortgage: EMI,
      monthlyMaintenance,
      breakEvenYear: breakEvenFound ? `Year ${breakEvenFound}` : '> ' + analysisPeriod + ' Yrs',
      equityAtEnd,
      chartData
    };
  }, [purchasePrice, monthlyRent, downPayment, mortgageRate, analysisPeriod]);

  const formatCurrency = (val) => {
    if (val >= 1000000) return `AED ${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `AED ${(val / 1000).toFixed(1)}K`;
    return `AED ${val.toFixed(0)}`;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111827] border border-white/[0.08] p-3 rounded-xl shadow-xl">
          <p className="text-white font-bold text-[13px] mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-4 mb-1 last:mb-0">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: entry.color }} />
                <span className="text-slate-300 text-[12px]">{entry.name === 'RentCost' ? 'Cost of Renting' : 'Cost of Buying'}</span>
              </div>
              <span className="text-white font-bold text-[12px]">
                {entry.value < 0 ? '-' : ''}AED {Math.abs(entry.value).toLocaleString()}
              </span>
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

      <div className="mb-6">
        <h2 className="text-[28px] font-[800] font-serif text-slate-800 dark:text-[#f0f0f0] m-0 mb-1.5">
          Rent vs Buy Analyzer
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mb-0">
          Find when buying becomes cheaper than renting
        </p>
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
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            />
          </div>

          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Monthly Rent (AED)
            </label>
            <input 
              type="number" 
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Down Payment
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{downPayment}%</span>
            </div>
            <input 
              type="range" 
              min="5" max="50" step="1" 
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Mortgage Rate
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{mortgageRate}%</span>
            </div>
            <input 
              type="range" 
              min="1" max="10" step="0.1" 
              value={mortgageRate}
              onChange={(e) => setMortgageRate(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Analysis Period
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{analysisPeriod} yrs</span>
            </div>
            <input 
              type="range" 
              min="3" max="30" step="1" 
              value={analysisPeriod}
              onChange={(e) => setAnalysisPeriod(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>
        </div>

        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="p-[16px_18px] rounded-xl bg-[#ef4444]/5 border border-[#ef4444]/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Monthly Rent
              </div>
              <div className="text-[22px] font-extrabold text-[#ef4444] font-serif">
                {formatCurrency(monthlyRent)}
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-[#10b981]/5 border border-[#10b981]/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Monthly Mortgage
              </div>
              <div className="text-[22px] font-extrabold text-[#10b981] font-serif">
                {formatCurrency(monthlyMortgage)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#8892a4] mt-0.5">
                +{formatCurrency(monthlyMaintenance)} maint.
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-[#c9a84c]/5 border border-[#c9a84c]/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Break-Even
              </div>
              <div className="text-[22px] font-extrabold text-[#c9a84c] font-serif">
                {breakEvenYear}
              </div>
            </div>
            <div className="p-[16px_18px] rounded-xl bg-blue-500/5 border border-blue-500/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                Equity at {analysisPeriod}Y
              </div>
              <div className="text-[22px] font-extrabold text-blue-500 font-serif">
                {formatCurrency(equityAtEnd)}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-6">
              Cost Crossover Analysis
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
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
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '3 3' }} />
                  <Legend 
                    verticalAlign="top" 
                    align="center"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '13px', color: '#f0f0f0', paddingBottom: '20px', fontWeight: '600' }}
                  />
                  <Line 
                    type="monotone" 
                    name="Cost of Renting" 
                    dataKey="RentCost" 
                    stroke="#ef4444" 
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 6, fill: '#ef4444', stroke: '#111827', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    name="Cost of Buying" 
                    dataKey="BuyCost" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 6, fill: '#10b981', stroke: '#111827', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center text-[12px] text-slate-500 dark:text-[#8892a4]">
              Cost of buying represents cumulative sunk costs (Interest + Maintenance + Fees - Property Appreciation). Lower is better.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RentVsBuyAnalyzer;
