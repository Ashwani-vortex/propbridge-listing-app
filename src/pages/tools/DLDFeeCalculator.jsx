import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const DLDFeeCalculator = ({ onBack }) => {
  const [propertyType, setPropertyType] = useState('off-plan');
  const [propertyPrice, setPropertyPrice] = useState(2000000);

  const {
    dldFee,
    agentComm,
    vatOnComm,
    trusteeFee,
    adminFee,
    titleDeed,
    totalFees,
    totalCost,
    feesPercentage,
    breakdown
  } = useMemo(() => {
    const P = propertyPrice || 0;
    
    // Core calculations
    const dldFee = P * 0.04;
    // Assuming 2% for resale off-plan or ready
    const agentComm = propertyType === 'ready' ? P * 0.02 : P * 0.02; // Keeping it 2% for both to match snippet, can be adjusted
    const vatOnComm = agentComm * 0.05;
    
    // Specific Dubai fees
    const trusteeFee = propertyType === 'off-plan' ? 5250 : 4200; // Oqood vs regular trustee
    const adminFee = propertyType === 'off-plan' ? 3150 : 580; // Admin/Oqood fee
    const titleDeed = propertyType === 'ready' ? 580 : 580;

    const totalFees = dldFee + agentComm + vatOnComm + trusteeFee + adminFee + titleDeed;
    const totalCost = P + totalFees;
    const feesPercentage = P > 0 ? (totalFees / P) * 100 : 0;

    const breakdown = [
      { name: 'DLD Registration', value: dldFee, color: '#c9a84c', percent: (dldFee/totalFees)*100 },
      { name: 'Agent Commission', value: agentComm, color: '#3b82f6', percent: (agentComm/totalFees)*100 },
      { name: 'VAT on Commission', value: vatOnComm, color: '#8b5cf6', percent: (vatOnComm/totalFees)*100 },
      { name: 'Trustee Office', value: trusteeFee, color: '#f59e0b', percent: (trusteeFee/totalFees)*100 },
      { name: 'Admin Fee', value: adminFee, color: '#10b981', percent: (adminFee/totalFees)*100 },
      { name: 'Title Deed', value: titleDeed, color: '#f0f0f0', percent: (titleDeed/totalFees)*100 }
    ].filter(item => item.value > 0);

    return {
      dldFee, agentComm, vatOnComm, trusteeFee, adminFee, titleDeed, totalFees, totalCost, feesPercentage, breakdown
    };
  }, [propertyPrice, propertyType]);

  const formatCurrency = (val) => {
    if (val >= 1000000) return `AED ${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `AED ${(val / 1000).toFixed(1)}K`;
    return `AED ${val.toFixed(0)}`;
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#111827] border border-white/[0.08] p-3 rounded-xl shadow-xl">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: data.color }} />
            <span className="text-slate-300 text-[12px]">{data.name}:</span>
          </div>
          <p className="text-white font-bold text-[14px]">AED {data.value.toLocaleString()}</p>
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
        <h2 className="text-[28px] font-[800] font-serif text-slate-800 dark:text-[#f0f0f0] m-0">
          DLD Fee Calculator
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mt-1 mb-0">
          Complete closing costs for Dubai property transactions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Left Column */}
        <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
          
          <div className="flex gap-0 mb-5 rounded-[10px] overflow-hidden border border-slate-200 dark:border-white/[0.08]">
            <button 
              onClick={() => setPropertyType('off-plan')}
              className={`flex-1 py-2.5 text-[13px] font-bold transition-colors ${
                propertyType === 'off-plan'
                  ? 'bg-[#c9a84c]/10 text-[#c9a84c]'
                  : 'bg-transparent text-slate-500 dark:text-[#8892a4] hover:bg-slate-50 dark:hover:bg-white/[0.02]'
              }`}
            >
              Off-Plan
            </button>
            <button 
              onClick={() => setPropertyType('ready')}
              className={`flex-1 py-2.5 text-[13px] font-bold transition-colors ${
                propertyType === 'ready'
                  ? 'bg-[#c9a84c]/10 text-[#c9a84c]'
                  : 'bg-transparent text-slate-500 dark:text-[#8892a4] hover:bg-slate-50 dark:hover:bg-white/[0.02]'
              }`}
            >
              Ready
            </button>
          </div>

          <div className="mb-6">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Property Price (AED)
            </label>
            <input 
              type="number" 
              value={propertyPrice}
              onChange={(e) => setPropertyPrice(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            />
          </div>

          <div className="mt-6">
            {breakdown.map((item, idx) => (
              <div key={idx} className="mb-3.5">
                <div className="flex justify-between mb-1">
                  <span className="text-[12px] text-slate-500 dark:text-[#8892a4]">
                    {item.name} {item.name === 'DLD Registration' ? '(4%)' : item.name === 'Agent Commission' ? '(2%)' : item.name === 'VAT on Commission' ? '(5%)' : ''}
                  </span>
                  <span className="text-[13px] font-bold" style={{ color: item.color }}>
                    AED {item.value.toLocaleString()}
                  </span>
                </div>
                <div className="h-[6px] rounded-[3px] bg-slate-100 dark:bg-[#1e2440] overflow-hidden">
                  <div 
                    className="h-full rounded-[3px] transition-all duration-300"
                    style={{ width: `${Math.min(item.percent, 100)}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}

            <div className="flex justify-between pt-4 mt-2 border-t-2 border-[#c9a84c]/20">
              <span className="text-[16px] font-bold text-slate-800 dark:text-[#f0f0f0]">
                Total Closing Costs
              </span>
              <span className="text-[22px] font-extrabold text-[#c9a84c] font-serif">
                AED {totalFees.toLocaleString()}
              </span>
            </div>
            <div className="text-[12px] text-slate-500 dark:text-[#4d5a78] mt-1 text-right">
              {feesPercentage.toFixed(2)}% of property price
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6">
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)] flex-1">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">
              Cost Distribution
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '12px', color: '#8892a4' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-[16px_18px] rounded-xl bg-blue-500/5 border border-blue-500/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Property Price
                </div>
                <div className="text-[22px] font-extrabold text-blue-500 font-serif">
                  {formatCurrency(propertyPrice)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-[#c9a84c]/5 border border-[#c9a84c]/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Total w/ Fees
                </div>
                <div className="text-[22px] font-extrabold text-[#c9a84c] font-serif">
                  {formatCurrency(totalCost)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-amber-500/5 border border-amber-500/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Fees as %
                </div>
                <div className="text-[22px] font-extrabold text-amber-500 font-serif">
                  {feesPercentage.toFixed(2)}%
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-purple-500/5 border border-purple-500/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Type
                </div>
                <div className="text-[22px] font-extrabold text-purple-500 font-serif capitalize">
                  {propertyType}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DLDFeeCalculator;
