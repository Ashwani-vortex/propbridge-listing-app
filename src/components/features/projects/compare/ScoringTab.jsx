import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';
import { calcScores, COLORS } from './CompareHelpers';
import { Coins, MapPin, Maximize, TrendingUp, ShieldCheck } from 'lucide-react';

const METRIC_ICONS = {
  Price: Coins,
  Location: MapPin,
  Size: Maximize,
  Yield: TrendingUp,
  Developer: ShieldCheck
};

const ScoringTab = ({ projects }) => {
  const [weights, setWeights] = useState({ 
    Price: 5, 
    Location: 5, 
    Size: 5, 
    Yield: 5, 
    Developer: 5 
  });

  const scored = useMemo(() => {
    return projects.map(p => {
      const s = calcScores(p);
      const total = Math.round(
        (s.priceValue    * weights.Price +
         s.locationRating * weights.Location +
         s.areaSize       * weights.Size +
         s.yieldScore     * weights.Yield +
         s.developerRep   * weights.Developer) /
        Object.values(weights).reduce((a, b) => a + b, 0)
      );
      return { project: p, score: Math.min(100, total) };
    });
  }, [projects, weights]);

  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const best = sorted[0];

  const barData = sorted.map(({ project, score }) => ({ name: project.t, score }));

  return (
    <div className="scoring-tab-container animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{ __html: `
        .scoring-tab-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 0.75rem 1.25rem;
        }
 
        /* Premium Controls Deck */
        .controls-deck {
          border-radius: 16px;
          padding: 1rem;
          background: rgba(252, 250, 245, 0.6);
          border: 1px solid rgba(236, 231, 217, 0.8);
          box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          transition: border-color 0.3s, background-color 0.3s;
        }
 
        .dark .controls-deck {
          background: rgba(15, 23, 42, 0.2);
          border-color: rgba(51, 65, 85, 0.4);
          box-shadow: none;
        }
 
        .controls-grid {
          display: grid;
          gap: 0.75rem;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        }
 
        .control-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(241, 245, 249, 0.8);
          border-radius: 12px;
          padding: 0.75rem 0.5rem;
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.02);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
 
        .dark .control-card {
          background: rgba(30, 41, 59, 0.3);
          border-color: rgba(71, 85, 105, 0.1);
        }
 
        .control-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
          border-color: rgba(204, 171, 89, 0.2);
        }
 
        /* Premium horizontal input range styling */
        .premium-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 4px;
          border-radius: 99px;
          outline: none;
          cursor: pointer;
          transition: background-color 0.3s;
        }
 
        /* Webkit Thumb */
        .premium-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #ccab59;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 8px rgba(204, 171, 89, 0.5);
          transition: all 0.2s;
        }
        
        .dark .premium-slider::-webkit-slider-thumb {
          border-color: #1e293b;
        }
 
        .premium-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(204, 171, 89, 0.7);
        }
 
        /* Firefox Thumb */
        .premium-slider::-moz-range-thumb {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: #ccab59;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 8px rgba(204, 171, 89, 0.5);
          transition: all 0.2s;
        }
        
        .dark .premium-slider::-moz-range-thumb {
          border-color: #1e293b;
        }
 
        .premium-slider::-moz-range-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(204, 171, 89, 0.7);
        }
 
        /* Perfect Match Showcase */
        .perfect-match-showcase {
          position: relative;
          border: 1px solid rgba(243, 232, 193, 0.8);
          background: linear-gradient(135deg, rgba(253, 248, 233, 0.8) 0%, rgba(255, 255, 255, 0.9) 100%);
          border-radius: 16px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow: hidden;
          box-shadow: 0 20px 40px -15px rgba(204, 171, 89, 0.15);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
 
        .dark .perfect-match-showcase {
          border-color: rgba(204, 171, 89, 0.15);
          background: linear-gradient(135deg, rgba(204, 171, 89, 0.08) 0%, rgba(15, 23, 42, 0.4) 100%);
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.4);
        }
 
        .perfect-match-showcase:hover {
          transform: translateY(-4px);
          box-shadow: 0 30px 60px -20px rgba(204, 171, 89, 0.25);
        }
 
        .dark .perfect-match-showcase:hover {
          box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
        }
 
        @media (min-width: 640px) {
          .perfect-match-showcase {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
        }
      `}} />
 
      {/* Weight Controls */}
      <div className="controls-deck">
        <div className="controls-grid">
          {Object.keys(weights).map((key) => {
            const Icon = METRIC_ICONS[key] || Coins;
            const pct = (weights[key] - 1) / 9 * 100;
            return (
              <div key={key} className="control-card">
                <div className="flex items-center gap-2">
                  <Icon size={13} className="text-[#ccab59]" />
                  <span className="text-[9.5px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    {key}
                  </span>
                </div>
                
                <input
                  type="range" 
                  min={1} 
                  max={10} 
                  value={weights[key]}
                  onChange={(e) => setWeights(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                  className="premium-slider"
                  style={{
                    background: `linear-gradient(to right, #ccab59 0%, #ccab59 ${pct}%, rgba(148, 163, 184, 0.2) ${pct}%, rgba(148, 163, 184, 0.2) 100%)`
                  }}
                />
 
                <div className="flex flex-col items-center">
                  <span className="text-[#ccab59] font-black text-[16px] leading-none mb-0.5">
                    {weights[key]}
                  </span>
                  <span className="text-[8px] font-black text-slate-350 dark:text-slate-600 uppercase tracking-widest">
                    Multiplier
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
 
      {/* Best Match Highlight */}
      {best && (
        <div className="perfect-match-showcase group">
          {/* Subtle light reflections */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#ccab59]/10 via-transparent to-transparent rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-4 z-10">
            <div className="w-14 h-14 rounded-xl overflow-hidden border border-white dark:border-slate-800 shadow-2xl group-hover:rotate-2 group-hover:scale-105 transition-all duration-300">
              <img
                src={best.project.cv}
                alt={best.project.t}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'; }}
              />
            </div>
            <div>
              <p className="text-[9px] text-[#ccab59] font-black uppercase tracking-[0.2em] mb-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ccab59] animate-pulse" />
                Your Perfect Match
              </p>
              <p className="text-[18px] font-black text-slate-900 dark:text-white leading-tight mb-1">
                {best.project.t}
              </p>
              <div className="flex items-center gap-2">
                 <span className="w-1 h-1 rounded-full bg-emerald-500" />
                 <p className="text-[9.5px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                   {best.project.d}
                 </p>
              </div>
            </div>
          </div>
          
          <div className="text-center sm:text-right z-10 flex flex-col items-center sm:items-end">
            <div className="inline-flex flex-col items-center sm:items-end bg-white/40 dark:bg-slate-950/20 px-4 py-1.5 rounded-xl border border-white/50 dark:border-slate-800/30">
               <span className="text-[30px] font-black text-[#ccab59] leading-none mb-0.5 tracking-tighter">
                 {best.score}
               </span>
               <span className="text-[8px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">
                 Weighted Confidence
               </span>
            </div>
          </div>
        </div>
      )}
 
      {/* Chart Section */}
      <div className="w-full h-[220px] bg-slate-50/30 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800/30 rounded-2xl p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={barData}
            margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
          >
            <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="rgba(148, 163, 184, 0.15)" />
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis 
              type="category" 
              dataKey="name" 
              width={110} 
              tick={{ fontSize: 9.5, fill: '#64748b', fontWeight: 800, letterSpacing: '0.02em' }} 
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
              contentStyle={{ 
                borderRadius: '12px', 
                border: '1px solid rgba(226, 232, 240, 0.8)', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                backdropFilter: 'blur(8px)',
                padding: '8px 12px'
              }}
              labelStyle={{ fontWeight: '900', marginBottom: '4px', color: '#1e293b' }}
              itemStyle={{ fontWeight: '800', color: '#ccab59' }}
              formatter={(v) => [`${v}%`, 'Match Confidence']} 
            />
            <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={18}>
              {barData.map((entry, index) => {
                // Best project match gets the active gold color, others get secondary slate blue elements
                const isWinner = entry.score === best?.score;
                return (
                  <Cell 
                    key={entry.name} 
                    fill={isWinner ? '#ccab59' : '#94a3b8'} 
                    className="transition-all duration-300 hover:opacity-85"
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ScoringTab;

