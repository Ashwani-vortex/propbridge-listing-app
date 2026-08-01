import React from 'react';

const RevenueTrend = ({ data }) => {
  const trendData = data || [];

  return (
    <div className="bg-white dark:bg-[#1a1c2e] border border-black/5 dark:border-white/5 rounded-xl p-[18px]">
      <div className="text-[16px] font-bold text-[#1a1a2e] dark:text-white font-serif mb-[10px]">
        Revenue & Compliance Trend
      </div>
      <div>
        {trendData.length === 0 ? (
          <div className="flex items-center justify-center h-[200px] text-slate-500">
            No trend data available
          </div>
        ) : (
          <>
            <svg viewBox="0 0 360 180" className="w-full h-[200px]">
              <defs>
                <linearGradient id="gGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a84c" stopOpacity="0.2"></stop>
                  <stop offset="95%" stopColor="#c9a84c" stopOpacity="0"></stop>
                </linearGradient>
              </defs>
              <path d="M25,75.78125 L87,82.12890625 L149,53.9453125 L211,47.08984375 L273,33.6328125 L335,25 L335,155 L25,155 Z" fill="url(#gGrad)"></path>
              <path d="M25,75.78125 L87,82.12890625 L149,53.9453125 L211,47.08984375 L273,33.6328125 L335,25" fill="none" stroke="#c9a84c" strokeWidth="2"></path>
              <path d="M25,53.599999999999994 L87,49.69999999999999 L149,45.8 L211,43.2 L273,40.599999999999994 L335,36.7" fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4,3"></path>
              
              <g className="text-gray-400 dark:text-gray-500 fill-current">
                {trendData.map((point, index) => {
                  const xPositions = [25, 87, 149, 211, 273, 335];
                  if (index >= xPositions.length) return null;
                  return (
                    <text key={index} x={xPositions[index]} y="174" textAnchor="middle" fontSize="10" fontFamily="'DM Sans','Segoe UI',system-ui,-apple-system,sans-serif">
                      {point.month || point.label}
                    </text>
                  );
                })}
              </g>

              {trendData.map((point, index) => {
                const xPositions = [25, 87, 149, 211, 273, 335];
                const yPositions = [75.78, 82.12, 53.94, 47.08, 33.63, 25]; // Simplified
                if (index >= xPositions.length) return null;
                return <circle key={index} cx={xPositions[index]} cy={yPositions[index]} r="3" fill="#c9a84c"></circle>
              })}
            </svg>
            <div className="flex gap-4 mt-[6px]">
              <div className="flex items-center gap-[5px] text-[11px] text-gray-400 dark:text-gray-500">
                <div className="w-[14px] h-[2px] bg-[#c9a84c]"></div>
                Revenue
              </div>
              <div className="flex items-center gap-[5px] text-[11px] text-gray-400 dark:text-gray-500">
                <div className="w-[14px] h-[2px] bg-[#10b981] border-t border-dashed border-[#10b981]"></div>
                Compliance
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RevenueTrend;
