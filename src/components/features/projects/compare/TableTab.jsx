import React, { useState } from 'react';
import { COLORS, TABLE_METRICS, getBestPrice } from './CompareHelpers';

const TableTab = ({ projects }) => {
  const [hoveredCol, setHoveredCol] = useState(null);
  const bestPrice = getBestPrice(projects);

  return (
    <div className="overflow-x-auto scrollbar-none md:scrollbar-thin px-4 py-1 select-none">
      <table className="w-full text-[10.5px] border-separate border-spacing-0 bg-transparent rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800/40">
        <thead>
          <tr className="bg-slate-50/50 dark:bg-slate-900/40">
            {/* Metric Column Header */}
            <th className="text-left text-[9px] text-slate-400 dark:text-slate-500 font-black py-2 px-3 w-[140px] uppercase tracking-widest sticky left-0 bg-[#fcfcfd] dark:bg-[#0f172a] z-20 border-b border-slate-100 dark:border-slate-800/50">
              Metric
            </th>
            
            {/* Project Column Headers */}
            {projects.map((p, i) => {
              const isHovered = hoveredCol === i;
              return (
                <th 
                  key={p.id || p.i}
                  onMouseEnter={() => setHoveredCol(i)}
                  onMouseLeave={() => setHoveredCol(null)}
                  className={`text-center py-2 px-2 min-w-[140px] border-b border-slate-100 dark:border-slate-800/50 transition-all duration-300 ${
                    isHovered ? 'bg-[#ccab59]/5 dark:bg-[#ccab59]/10' : ''
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    {/* Brand indicator dot */}
                    <div 
                      className="w-1.5 h-1.5 rounded-full ring-2 ring-offset-1 dark:ring-offset-slate-900 shadow-sm"
                      style={{ 
                        backgroundColor: COLORS[i],
                        borderColor: COLORS[i] + '40',
                        '--tw-ring-color': COLORS[i] + '20'
                      }}
                    />
                    {/* Project Title */}
                    <span className="text-[11px] font-black text-slate-800 dark:text-white truncate max-w-[120px] tracking-tight">
                      {p.title || p.t}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        
        <tbody>
          {TABLE_METRICS.map(({ key, fn, highlight }, rowIdx) => (
            <tr
              key={key}
              className={`group transition-all duration-250 ${
                rowIdx % 2 === 0 ? 'bg-slate-50/20 dark:bg-slate-800/5' : 'bg-transparent'
              } hover:bg-slate-100/30 dark:hover:bg-slate-800/10`}
            >
              {/* Row Metric Name */}
              <td className="py-1.5 px-3 text-[10px] text-slate-500 dark:text-slate-400 font-extrabold border-b border-slate-50 dark:border-slate-800/30 sticky left-0 bg-[#fcfcfd] dark:bg-[#0f172a] group-hover:bg-slate-100/80 dark:group-hover:bg-slate-800/40 z-10 transition-colors">
                {key}
              </td>
              
              {/* Row Project Value Cells */}
              {projects.map((p, i) => {
                const val = fn(p);
                const isHovered = hoveredCol === i;
                
                // Fine-grained beautiful badging and styling
                const isPrice = key === 'Price';
                const isDev = key === 'Developer';
                const isCompletion = key === 'Completion';
                const isStatus = key === 'Status';
                const isBestPrice = isPrice && p.price === bestPrice;
                
                let renderedValue = (
                  <span className={`text-[10px] font-extrabold tracking-tight transition-colors ${
                    isDev ? 'text-[#ccab59] font-black' :
                    highlight === 'gold' ? 'text-[#ccab59]' :
                    highlight === 'blue' ? 'text-blue-500' :
                    'text-slate-600 dark:text-slate-300'
                  }`}>
                    {val}
                  </span>
                );
 
                if (isPrice && val !== '—') {
                  renderedValue = (
                    <div className="flex flex-col items-center">
                      <span className={`text-[11px] font-black tracking-tight ${isBestPrice ? 'text-emerald-500' : 'text-[#ccab59]'}`}>
                        {val}
                      </span>
                      {isBestPrice && (
                        <span className="text-[7.5px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-full mt-0.5 uppercase tracking-wider">
                          Best Price
                        </span>
                      )}
                    </div>
                  );
                } else if (isCompletion && val !== '—') {
                  const pct = parseInt(val) || 0;
                  renderedValue = (
                    <div className="flex flex-col items-center gap-1 w-full px-2">
                      <span className="text-[10px] font-extrabold text-blue-500 dark:text-blue-400">{val}</span>
                      <div className="w-full max-w-[80px] h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" 
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                } else if (isStatus && val !== '—') {
                  const isReady = String(val).toLowerCase().includes('ready') || String(val).toLowerCase().includes('completed');
                  renderedValue = (
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider ${
                      isReady 
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {val}
                    </span>
                  );
                }
 
                return (
                  <td 
                    key={p.id || p.i}
                    onMouseEnter={() => setHoveredCol(i)}
                    onMouseLeave={() => setHoveredCol(null)}
                    className={`py-1.5 px-2 text-center border-b border-slate-50 dark:border-slate-800/30 transition-all duration-300 ${
                      isHovered ? 'bg-[#ccab59]/5 dark:bg-[#ccab59]/10' : ''
                    }`}
                  >
                    {renderedValue}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableTab;
