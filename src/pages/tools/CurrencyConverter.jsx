import React, { useState, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';

// Static exchange rates relative to 1 AED (approximate for demo)
const EXCHANGE_RATES = {
  AED: 1,
  USD: 0.2723, // 1 / 3.67
  EUR: 0.2520, // 1 / ~3.96
  GBP: 0.2155, // 1 / ~4.64
  INR: 22.62,
  RUB: 24.90,
  CNY: 1.97,
  PKR: 75.56,
  PHP: 15.51
};

const CURRENCY_INFO = [
  { code: 'AED', flag: '🇦🇪', name: 'UAE Dirham' },
  { code: 'USD', flag: '🇺🇸', name: 'US Dollar' },
  { code: 'EUR', flag: '🇪🇺', name: 'Euro' },
  { code: 'GBP', flag: '🇬🇧', name: 'British Pound' },
  { code: 'INR', flag: '🇮🇳', name: 'Indian Rupee' },
  { code: 'RUB', flag: '🇷🇺', name: 'Russian Ruble' },
  { code: 'CNY', flag: '🇨🇳', name: 'Chinese Yuan' },
  { code: 'PKR', flag: '🇵🇰', name: 'Pakistani Rupee' },
  { code: 'PHP', flag: '🇵🇭', name: 'Philippine Peso' }
];

const CurrencyConverter = ({ onBack }) => {
  const [amount, setAmount] = useState(1000000);
  const [fromCurrency, setFromCurrency] = useState('AED');

  const handlePresetSelect = (val) => {
    setFromCurrency('AED');
    setAmount(val);
  };

  const convertedValues = useMemo(() => {
    // First convert input to AED
    const amountInAED = amount / EXCHANGE_RATES[fromCurrency];
    
    // Then convert AED to all others
    return CURRENCY_INFO.map(curr => ({
      ...curr,
      value: amountInAED * EXCHANGE_RATES[curr.code]
    })).filter(curr => curr.code !== fromCurrency);
  }, [amount, fromCurrency]);

  const formatNumber = (num, isLarge = false) => {
    if (isLarge) {
      if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
      if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
  };

  const tableData = [500000, 1000000, 2000000, 5000000, 10000000];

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
          Currency Converter
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-[#8892a4] mb-0">
          Convert AED to major currencies for property pricing
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Left Column */}
        <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
          <div className="mb-4">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              Amount
            </label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            />
          </div>

          <div className="mb-5">
            <label className="text-[11px] font-bold text-slate-500 dark:text-[#4d5a78] mb-1.5 block uppercase tracking-[0.5px]">
              From Currency
            </label>
            <select 
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-4 py-3 rounded-[10px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1a1f35] text-[14px] text-slate-800 dark:text-[#f0f0f0] transition-colors focus:outline-none focus:border-[#c9a84c]"
            >
              {CURRENCY_INFO.map(curr => (
                <option key={curr.code} value={curr.code}>
                  {curr.flag} {curr.code} - {curr.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-1.5 flex-wrap mb-4">
            {[
              { label: 'AED 500K', value: 500000 },
              { label: 'AED 1.0M', value: 1000000 },
              { label: 'AED 2.0M', value: 2000000 },
              { label: 'AED 5.0M', value: 5000000 },
              { label: 'AED 10.0M', value: 10000000 },
            ].map(preset => (
              <button 
                key={preset.value}
                onClick={() => handlePresetSelect(preset.value)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                  fromCurrency === 'AED' && amount === preset.value
                    ? 'border border-[#c9a84c] bg-[#c9a84c]/10 text-[#c9a84c]'
                    : 'border border-slate-200 dark:border-white/[0.08] bg-transparent text-slate-600 dark:text-[#8892a4] hover:border-slate-300 dark:hover:border-white/[0.15]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col">
            {convertedValues.map((curr, idx) => (
              <div key={curr.code} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-white/[0.04] last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-[20px]">{curr.flag}</span>
                  <div>
                    <div className="text-[13px] font-bold text-slate-800 dark:text-[#f0f0f0]">
                      {curr.code}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-[#4d5a78]">
                      {curr.name}
                    </div>
                  </div>
                </div>
                <span className="text-[16px] font-bold text-slate-800 dark:text-[#f0f0f0] font-serif">
                  {formatNumber(curr.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div>
          <div className="bg-white dark:bg-[#1a1f35] border border-slate-200 dark:border-white/[0.08] rounded-[16px] p-6 shadow-sm dark:shadow-[0_2px_12px_rgba(0,0,0,0.08)] overflow-hidden">
            <div className="text-[14px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-4">
              Property Price in Major Currencies
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12px] min-w-[400px]">
                <thead>
                  <tr>
                    <th className="p-[8px_10px] text-left text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[10px] uppercase">
                      AED Price
                    </th>
                    <th className="p-[8px_10px] text-right text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[10px]">
                      🇺🇸 USD
                    </th>
                    <th className="p-[8px_10px] text-right text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[10px]">
                      🇪🇺 EUR
                    </th>
                    <th className="p-[8px_10px] text-right text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[10px]">
                      🇬🇧 GBP
                    </th>
                    <th className="p-[8px_10px] text-right text-slate-500 dark:text-[#4d5a78] font-bold border-b-2 border-[#c9a84c]/20 text-[10px]">
                      🇮🇳 INR
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((aedValue) => (
                    <tr key={aedValue} className="border-b border-slate-100 dark:border-white/[0.02] last:border-0 hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="p-[8px_10px] text-[#c9a84c] font-bold whitespace-nowrap">
                        AED {formatNumber(aedValue, true)}
                      </td>
                      <td className="p-[8px_10px] text-right text-slate-800 dark:text-[#f0f0f0] font-medium">
                        {formatNumber(aedValue * EXCHANGE_RATES.USD, true)}
                      </td>
                      <td className="p-[8px_10px] text-right text-slate-800 dark:text-[#f0f0f0] font-medium">
                        {formatNumber(aedValue * EXCHANGE_RATES.EUR, true)}
                      </td>
                      <td className="p-[8px_10px] text-right text-slate-800 dark:text-[#f0f0f0] font-medium">
                        {formatNumber(aedValue * EXCHANGE_RATES.GBP, true)}
                      </td>
                      <td className="p-[8px_10px] text-right text-slate-800 dark:text-[#f0f0f0] font-medium">
                        {formatNumber(aedValue * EXCHANGE_RATES.INR, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverter;
