import React, { useState } from 'react';
import MortgageCalculator from './MortgageCalculator';
import ROICalculator from './ROICalculator';
import DLDFeeCalculator from './DLDFeeCalculator';
import RentVsBuyAnalyzer from './RentVsBuyAnalyzer';
import CurrencyConverter from './CurrencyConverter';
import AreaComparison from './AreaComparison';
import DLDDataManager from './DLDDataManager';

const ToolsPage = () => {
  const [activeTool, setActiveTool] = useState(null);

  const tools = [
    {
      title: 'Mortgage Calculator',
      description: 'EMI, amortization schedule, and scenario comparison with UAE presets',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
      ),
      iconBg: 'bg-[#c9a84c]/10 dark:bg-[#c9a84c]/[0.07]',
    },
    {
      title: 'ROI Calculator',
      description: 'Total ROI, cash-on-cash return, break-even analysis with growth projections',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <line x1="18" y1="20" x2="18" y2="10"></line>
          <line x1="12" y1="20" x2="12" y2="4"></line>
          <line x1="6" y1="20" x2="6" y2="14"></line>
        </svg>
      ),
      iconBg: 'bg-[#10b981]/10 dark:bg-[#10b981]/[0.07]',
    },
    {
      title: 'DLD Fee Calculator',
      description: 'Complete closing cost breakdown with off-plan vs ready toggles',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
          <line x1="7" y1="7" x2="7.01" y2="7"></line>
        </svg>
      ),
      iconBg: 'bg-[#3b82f6]/10 dark:bg-[#3b82f6]/[0.07]',
    },
    {
      title: 'Rent vs Buy Analyzer',
      description: 'Crossover analysis showing when buying becomes cheaper than renting',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      ),
      iconBg: 'bg-[#8b5cf6]/10 dark:bg-[#8b5cf6]/[0.07]',
    },
    {
      title: 'Currency Converter',
      description: 'AED conversion for 8 major currencies with property price context',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="2" y1="12" x2="22" y2="12"></line>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"></path>
        </svg>
      ),
      iconBg: 'bg-[#f59e0b]/10 dark:bg-[#f59e0b]/[0.07]',
    },
    {
      title: 'Area Comparison',
      description: 'Side-by-side community analytics with charts and DLD data',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
          <polyline points="2 17 12 22 22 17"></polyline>
          <polyline points="2 12 12 17 22 12"></polyline>
        </svg>
      ),
      iconBg: 'bg-[#ef4444]/10 dark:bg-[#ef4444]/[0.07]',
    },
    {
      title: 'DLD Data Manager',
      description: 'Import official Dubai Land Department open data CSV files',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 shrink-0 inline-block align-middle">
          <polyline points="16 16 12 12 8 16"></polyline>
          <line x1="12" y1="12" x2="12" y2="21"></line>
          <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path>
        </svg>
      ),
      iconBg: 'bg-[#8b5cf6]/10 dark:bg-[#8b5cf6]/[0.07]',
    }
  ];

  if (activeTool === 'Mortgage Calculator') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <MortgageCalculator onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'ROI Calculator') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <ROICalculator onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'DLD Fee Calculator') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <DLDFeeCalculator onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'Rent vs Buy Analyzer') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <RentVsBuyAnalyzer onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'Currency Converter') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <CurrencyConverter onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'Area Comparison') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <AreaComparison onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  if (activeTool === 'DLD Data Manager') {
    return (
      <div className="p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
        <DLDDataManager onBack={() => setActiveTool(null)} />
      </div>
    );
  }

  return (
    <div className="page-transition p-6 lg:p-8 min-h-[calc(100vh-64px)] bg-[#f3efe6] dark:bg-[#0a0d18]">
      <div className="mb-8">
        <h2 className="text-[30px] font-extrabold font-serif text-slate-800 dark:text-[#f0f0f0] mb-1.5">
          Financial Tools
        </h2>
        <p className="text-[15px] text-slate-600 dark:text-[#8892a4] max-w-[500px]">
          Premium real estate calculators built for Dubai's market
        </p>
      </div>

      <div className="relative">
        {/* Grid Preview (Slightly Blurred, Locked) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 opacity-70 blur-[2px] pointer-events-none select-none transition-all duration-500">
          {tools.map((tool, index) => (
            <div 
              key={index}
              className="group cursor-pointer rounded-2xl p-7 transition-all duration-300
                         bg-white dark:bg-[#1a1f35]
                         border border-slate-200 dark:border-white/[0.08]
                         shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-start gap-4">
                <div className={`w-[52px] h-[52px] rounded-xl flex items-center justify-center shrink-0 ${tool.iconBg}`}>
                  {tool.icon}
                </div>
                <div>
                  <div className="text-[17px] font-bold text-slate-800 dark:text-[#f0f0f0] mb-1.5 font-sans">
                    {tool.title}
                  </div>
                  <div className="text-[13px] text-slate-600 dark:text-[#8892a4] leading-relaxed">
                    {tool.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Coming Soon Overlay Above the Grid */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-screen flex items-center justify-center bg-transparent">
          <div className="w-full bg-[#f3efe6]/95 dark:bg-[#0a0d18]/95 border-y border-[#c9a84c]/25 dark:border-[#c9a84c]/15 py-6 sm:py-8 shadow-2xl flex flex-col items-center justify-center animate-in fade-in duration-500 overflow-hidden">
            {/* Giant Dynamic Drop Header */}
            <h1 className="text-[#c9a84c] text-[36px] sm:text-[54px] md:text-[68px] lg:text-[80px] xl:text-[96px] leading-none uppercase font-black font-sans flex items-center justify-center select-none drop-shadow-[0_4px_12px_rgba(197,168,76,0.15)] mb-3">
              {"COMING SOON".split("").map((char, index) => (
                <span 
                  key={index} 
                  className="inline-block animate-letter-drop"
                  style={{ 
                    animationDelay: `${index * 0.07}s`,
                  }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              ))}
              <style>{`
                @keyframes letterDrop {
                  0% {
                    opacity: 0;
                    transform: translateY(-60px) scale(0.9);
                    filter: blur(4px);
                  }
                  60% {
                    opacity: 1;
                    transform: translateY(6px) scale(1.02);
                    filter: blur(0);
                  }
                  80% {
                    transform: translateY(-2px) scale(0.99);
                  }
                  100% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                  }
                }
                @keyframes subtitleAppear {
                  to {
                    opacity: 0.9;
                    transform: translateY(0);
                  }
                }
                .animate-letter-drop {
                  opacity: 0;
                  animation: letterDrop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                }
                .subtitle-fade-in {
                  opacity: 0;
                  transform: translateY(8px);
                  animation: subtitleAppear 0.8s ease-out 1.2s forwards;
                }
              `}</style>
            </h1>
            
            <p className="subtitle-fade-in text-[11px] sm:text-[13px] md:text-[14px] text-[#a38847] dark:text-[#c9a84c] tracking-[0.3em] sm:tracking-[0.4em] uppercase font-black select-none text-center px-4">
              Premium Financial Calculators & Planners
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolsPage;
