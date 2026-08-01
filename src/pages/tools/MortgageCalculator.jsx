import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const MortgageCalculator = ({ onBack }) => {
  const [preset, setPreset] = useState('expat');
  const [mortgageType, setMortgageType] = useState('conventional');
  const [propertyPrice, setPropertyPrice] = useState(2000000);
  const [downPayment, setDownPayment] = useState(20);
  const [interestRate, setInterestRate] = useState(4.75);
  const [loanTerm, setLoanTerm] = useState(25);
  const [monthlySalary, setMonthlySalary] = useState(30000);
  const [buyerAge, setBuyerAge] = useState(30);
  const [includeFees, setIncludeFees] = useState(true);

  const handlePresetSelect = (selected) => {
    setPreset(selected);
    if (selected === 'expat') {
      setDownPayment(20);
      setInterestRate(4.75);
    } else {
      setDownPayment(15);
      setInterestRate(4.25);
    }
  };

  const getMinimumDownPayment = (price, buyerType) => {
    const above5M = price > 5000000;
    if (buyerType === 'national') {
      return above5M ? 30 : 15;
    }
    return above5M ? 30 : 20;
  };

  // Calculations
  const calc = useMemo(() => {
    const minimumDP = getMinimumDownPayment(propertyPrice, preset);
    const validationErrors = [];

    if (downPayment < minimumDP) {
      validationErrors.push(`Minimum down payment for ${preset === 'national' ? 'UAE Nationals' : 'Expats'} is ${minimumDP}%`);
    }
    if (loanTerm > 25) {
      validationErrors.push('Maximum UAE mortgage tenure is 25 years');
    }
    if (buyerAge + loanTerm > (preset === 'national' ? 70 : 65)) {
      validationErrors.push('Mortgage exceeds maximum eligible age');
    }

    const downPaymentAmount = propertyPrice * (downPayment / 100);
    const P = propertyPrice - downPaymentAmount;

    const dldFee = propertyPrice * 0.04;
    const dldAdminFee = propertyPrice > 500000 ? 4000 : 2000;
    const brokerFee = propertyPrice * 0.02;
    const processingFee = P * 0.01;
    const valuationFee = 3000;
    const mortgageRegistrationFee = P * 0.0025;
    const totalFees = dldFee + dldAdminFee + brokerFee + processingFee + valuationFee + mortgageRegistrationFee;
    
    const totalCashRequired = downPaymentAmount + (includeFees ? totalFees : 0);

    const r = (interestRate / 100) / 12;
    const n = loanTerm * 12;
    
    let EMI = 0;
    if (r > 0 && n > 0) {
      EMI = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    } else if (n > 0) {
      EMI = P / n;
    }

    const maxAllowedEMI = monthlySalary * 0.5;
    const eligible = EMI <= maxAllowedEMI;
    const salaryUsage = (EMI / monthlySalary) * 100;

    let balance = P;
    const chartData = [];
    const scheduleData = [];
    
    let accumulatedInterest = 0;
    let accumulatedPayment = 0;
    const fixedYears = 3;
    const futureRate = 6.25;
    const futureR = (futureRate / 100) / 12;
    let baseEMI = EMI;

    for (let year = 1; year <= loanTerm; year++) {
      let yearInterest = 0;
      let yearPrincipal = 0;
      let yearEMI = 0;

      let currentR = year <= fixedYears ? r : futureR;
      let remainingN = (loanTerm - year + 1) * 12;
      
      let currentEMI = baseEMI;
      if (year > fixedYears && balance > 0) {
        if (currentR > 0 && remainingN > 0) {
          currentEMI = balance * currentR * Math.pow(1 + currentR, remainingN) / (Math.pow(1 + currentR, remainingN) - 1);
        } else if (remainingN > 0) {
          currentEMI = balance / remainingN;
        }
      }

      for (let m = 1; m <= 12; m++) {
        if (balance <= 0) break;
        const interestForMonth = balance * currentR;
        const principalForMonth = currentEMI - interestForMonth;
        
        yearInterest += interestForMonth;
        yearPrincipal += principalForMonth;
        yearEMI += currentEMI;
        balance = Math.max(0, balance - principalForMonth);
      }
      
      accumulatedInterest += yearInterest;
      accumulatedPayment += yearEMI;

      chartData.push({
        name: `Y${year}`,
        Principal: Math.round(yearPrincipal),
        Interest: Math.round(yearInterest)
      });
      
      scheduleData.push({
        year: year,
        emi: yearEMI,
        interest: yearInterest,
        principal: yearPrincipal,
        balance: balance
      });
    }

    return {
      EMI: baseEMI, P, totalInterest: accumulatedInterest, totalPayment: accumulatedPayment, chartData, scheduleData,
      downPaymentAmount, dldFee, dldAdminFee, brokerFee, processingFee, valuationFee, mortgageRegistrationFee, totalFees,
      totalCashRequired, eligible, maxAllowedEMI, salaryUsage, validationErrors
    };
  }, [propertyPrice, downPayment, interestRate, loanTerm, preset, monthlySalary, buyerAge, includeFees]);

  const { EMI, P, totalInterest, totalPayment, chartData, scheduleData, downPaymentAmount, dldFee, processingFee, totalFees, totalCashRequired, eligible, salaryUsage, validationErrors } = calc;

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
            <div key={index} className="flex items-center gap-2 mb-1 last:mb-0">
              <div className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-300 text-[12px]">{entry.name}:</span>
              <span className="text-white font-bold text-[12px]">{entry.value.toLocaleString()}</span>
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
            Mortgage Calculator
          </h2>
          <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mt-1 mb-0">
            Calculate EMI with UAE-specific presets and scenario comparison
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => handlePresetSelect('expat')}
            className={`px-[18px] py-[10px] rounded-[10px] text-left transition-all ${
              preset === 'expat' 
                ? 'border-2 border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]' 
                : 'border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-gray-900 text-slate-800 dark:text-[#f0f0f0] hover:border-slate-300 dark:hover:border-white/[0.15]'
            }`}
          >
            <div className="text-[12px] font-bold">Expat</div>
            <div className={`text-[10px] font-medium mt-0.5 ${preset === 'expat' ? 'text-[#c9a84c]' : 'text-slate-500 dark:text-[#4d5a78]'}`}>
              20% down, 4.75%
            </div>
          </button>
          <button 
            onClick={() => handlePresetSelect('national')}
            className={`px-[18px] py-[10px] rounded-[10px] text-left transition-all ${
              preset === 'national' 
                ? 'border-2 border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]' 
                : 'border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-gray-900 text-slate-800 dark:text-[#f0f0f0] hover:border-slate-300 dark:hover:border-white/[0.15]'
            }`}
          >
            <div className="text-[12px] font-bold">UAE National</div>
            <div className={`text-[10px] font-medium mt-0.5 ${preset === 'national' ? 'text-[#c9a84c]' : 'text-slate-500 dark:text-[#4d5a78]'}`}>
              15% down, 4.25%
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 mb-6">
        <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
          <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-[18px] flex justify-between items-center">
            <span>Loan Parameters</span>
            <select 
              value={mortgageType}
              onChange={(e) => setMortgageType(e.target.value)}
              className="text-[11px] bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.05] rounded-[6px] px-2 py-1 text-slate-600 dark:text-slate-300 outline-none"
            >
              <option value="conventional">Conventional</option>
              <option value="islamic">Islamic</option>
            </select>
          </div>
          
          <div className="mb-4">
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

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Down Payment
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{downPayment}%</span>
            </div>
            <input 
              type="range" 
              min="5" max="80" step="1" 
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                {mortgageType === 'islamic' ? 'Profit Rate' : 'Interest Rate'}
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{interestRate}%</span>
            </div>
            <input 
              type="range" 
              min="1" max="10" step="0.05" 
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <div className="flex justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] block uppercase tracking-[0.5px]">
                Loan Term
              </label>
              <span className="text-[14px] font-bold text-[#c9a84c]">{loanTerm} yrs</span>
            </div>
            <input 
              type="range" 
              min="1" max="30" step="1" 
              value={loanTerm}
              onChange={(e) => setLoanTerm(Number(e.target.value))}
              className="w-full h-[6px] accent-[#c9a84c] cursor-pointer"
            />
          </div>

          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Monthly Salary (AED)
            </label>
            <input 
              type="number" 
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            />
          </div>

          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
                Buyer Age
              </label>
              <input 
                type="number" 
                value={buyerAge}
                onChange={(e) => setBuyerAge(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
              />
            </div>
            <div className="flex flex-col justify-end pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={includeFees}
                  onChange={(e) => setIncludeFees(e.target.checked)}
                  className="w-4 h-4 accent-[#c9a84c] cursor-pointer"
                />
                <span className="text-[12px] font-semibold text-slate-600 dark:text-slate-300">Include Fees</span>
              </label>
            </div>
          </div>

          <button className="w-full py-2.5 mt-2 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-transparent text-slate-600 dark:text-[#8892a4] text-[12px] font-bold hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
            Compare Scenarios
          </button>
        </div>

        <div className="flex flex-col gap-6">
          {validationErrors.length > 0 && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              {validationErrors.map((err, idx) => (
                <div key={idx} className="text-red-500 text-[13px] font-semibold flex items-center gap-2 mb-1 last:mb-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  {err}
                </div>
              ))}
            </div>
          )}

          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              <div className="p-[16px_18px] rounded-xl bg-[#c9a84c]/5 border border-[#c9a84c]/20">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Monthly EMI
                </div>
                <div className="text-[22px] font-extrabold text-[#c9a84c] font-serif">
                  {formatCurrency(EMI)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Total Cash Needed
                </div>
                <div className="text-[22px] font-extrabold text-emerald-600 dark:text-emerald-500 font-serif">
                  {formatCurrency(totalCashRequired)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-blue-500/5 border border-blue-500/20">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Loan Amount
                </div>
                <div className="text-[22px] font-extrabold text-blue-600 dark:text-blue-500 font-serif">
                  {formatCurrency(P)}
                </div>
              </div>
              <div className={`p-[16px_18px] rounded-xl border ${eligible ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Eligibility
                </div>
                <div className={`text-[22px] font-extrabold font-serif ${eligible ? 'text-emerald-600 dark:text-emerald-500' : 'text-red-600 dark:text-red-500'}`}>
                  {eligible ? 'Eligible' : 'Not Eligible'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="p-[16px_18px] rounded-xl bg-red-500/5 border border-red-500/20">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Total {mortgageType === 'islamic' ? 'Profit' : 'Interest'}
                </div>
                <div className="text-[16px] font-extrabold text-red-600 dark:text-red-500 font-serif">
                  {formatCurrency(totalInterest)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  DLD Fee (4%)
                </div>
                <div className="text-[16px] font-extrabold text-slate-800 dark:text-[#f0f0f0] font-serif">
                  {formatCurrency(dldFee)}
                </div>
              </div>
              <div className="p-[16px_18px] rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Processing Fee
                </div>
                <div className="text-[16px] font-extrabold text-slate-800 dark:text-[#f0f0f0] font-serif">
                  {formatCurrency(processingFee)}
                </div>
              </div>
              <div className={`p-[16px_18px] rounded-xl border ${salaryUsage < 40 ? 'bg-emerald-500/5 border-emerald-500/20' : salaryUsage <= 50 ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-[#4d5a78] uppercase tracking-[0.5px] mb-1">
                  Debt Burden (DBR)
                </div>
                <div className={`text-[16px] font-extrabold font-serif ${salaryUsage < 40 ? 'text-emerald-600 dark:text-emerald-500' : salaryUsage <= 50 ? 'text-yellow-600 dark:text-yellow-500' : 'text-red-600 dark:text-red-500'}`}>
                  {salaryUsage.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <div className="flex justify-between items-end mb-6">
              <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0]">
                Amortization Breakdown
              </div>
              <div className="text-[11px] text-slate-500 font-semibold bg-slate-100 dark:bg-white/[0.05] px-2 py-1 rounded">
                Fixed 3 yrs, then 6.25% var
              </div>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={14}>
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
                  <Bar dataKey="Principal" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="Interest" name={mortgageType === 'islamic' ? 'Profit' : 'Interest'} stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
        <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-3.5">
          Yearly Amortization Schedule
        </div>
        <div className="overflow-auto max-h-[400px] border border-slate-100 dark:border-transparent rounded-lg">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr>
                {['Year', 'Annual EMI', mortgageType === 'islamic' ? 'Profit' : 'Interest', 'Principal', 'End Balance'].map((header, idx) => (
                  <th key={idx} className="p-[10px_12px] text-right text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[11px] uppercase tracking-[0.5px] sticky top-0 bg-slate-50 dark:bg-[#1a1f35] z-10">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scheduleData.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] border-b border-slate-100 dark:border-white/[0.02] last:border-0">
                  <td className="p-[8px_12px] text-right text-slate-800 dark:text-[#f0f0f0] font-semibold">{row.year}</td>
                  <td className="p-[8px_12px] text-right text-slate-600 dark:text-[#f0f0f0]">{formatCurrency(row.emi)}</td>
                  <td className="p-[8px_12px] text-right text-red-500 dark:text-[#ef4444]">{formatCurrency(row.interest)}</td>
                  <td className="p-[8px_12px] text-right text-green-600 dark:text-[#10b981]">{formatCurrency(row.principal)}</td>
                  <td className="p-[8px_12px] text-right text-slate-500 dark:text-[#8892a4]">{formatCurrency(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MortgageCalculator;
