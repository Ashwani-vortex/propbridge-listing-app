import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip 
} from 'recharts';
import { COLORS, RADAR_AXES, calcScores } from './CompareHelpers';

const RadarTab = ({ projects }) => {
  const data = RADAR_AXES.map(({ key, label }) => {
    const entry = { metric: label };
    projects.forEach(p => {
      entry[p.t] = calcScores(p)[key];
    });
    return entry;
  });

  return (
    <div className="radar-tab-container animate-in fade-in duration-500">
      {/* Dynamic Styled Custom CSS to support dark mode & premium visuals */}
      <style dangerouslySetInnerHTML={{ __html: `
        .radar-tab-container {
          display: flex;
          flex-direction: column;
          width: 100%;
          padding: 0.75rem 1.25rem;
        }
 
        .radar-chart-wrapper {
          position: relative;
          width: 100%;
          max-width: 480px;
          height: 250px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }
 
        /* Customize Recharts Tick Styles */
        .recharts-polar-angle-axis-tick text {
          font-family: 'Inter', sans-serif !important;
          font-weight: 850 !important;
          font-size: 8.5px !important;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          fill: #64748b !important;
          transition: fill 0.3s;
        }
        
        .dark .recharts-polar-angle-axis-tick text {
          fill: #94a3b8 !important;
        }
 
        /* Legend Section */
        .radar-legend {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
          margin-top: 0.5rem;
        }
 
        .radar-legend-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.3rem 0.75rem;
          border-radius: 99px;
          background: rgba(248, 250, 252, 0.8);
          border: 1px solid rgba(226, 232, 240, 0.8);
          backdrop-filter: blur(8px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
 
        .dark .radar-legend-item {
          background: rgba(30, 41, 59, 0.4);
          border-color: rgba(51, 65, 85, 0.4);
        }
 
        .radar-legend-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
 
        /* Score Cards Section */
        .radar-cards-grid {
          display: grid;
          gap: 0.75rem;
          width: 100%;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        }
 
        .radar-project-card {
          border-radius: 16px;
          border: 1px solid;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.03);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
 
        .dark .radar-project-card {
          background: rgba(15, 23, 42, 0.3);
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.3);
        }
 
        .radar-project-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: currentColor;
          opacity: 0.7;
          border-radius: 3px 3px 0 0;
        }
 
        .radar-project-card:hover {
          transform: translateY(-4px) scale(1.01);
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.08);
          background: rgba(255, 255, 255, 0.95);
        }
 
        .dark .radar-project-card:hover {
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.5);
          background: rgba(15, 23, 42, 0.6);
        }
 
        /* Micro progress bar glows */
        .radar-metric-bar {
          position: relative;
          border-radius: 99px;
          height: 4px;
          background: rgba(226, 232, 240, 0.8);
          overflow: hidden;
          width: 100%;
        }
 
        .dark .radar-metric-bar {
          background: rgba(51, 65, 85, 0.4);
        }
 
        .radar-metric-progress {
          height: 100%;
          border-radius: 99px;
          transition: width 1s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }
 
        .radar-metric-progress::after {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 20px;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
          animation: bar-glow-slide 2s infinite linear;
        }
 
        @keyframes bar-glow-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}} />
 
      {/* Chart Section with SVG Filter for Soft Radars Glow */}
      <div className="radar-chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="62%" data={data}>
            <defs>
              <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <PolarGrid stroke="rgba(148, 163, 184, 0.15)" strokeDasharray="4 4" />
            <PolarAngleAxis dataKey="metric" />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', 
                border: '1px solid rgba(226, 232, 240, 0.8)', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                boxShadow: '0 15px 20px -5px rgba(0, 0, 0, 0.1)',
                backdropFilter: 'blur(8px)',
                fontSize: '10.5px',
                fontWeight: '800',
                padding: '6px 10px'
              }}
              itemStyle={{ color: '#1e293b' }}
              formatter={(v) => [`${Math.round(v)} / 100`, 'Confidence Rating']}
            />
            {projects.map((p, i) => (
              <Radar
                key={p.i}
                name={p.t}
                dataKey={p.t}
                stroke={COLORS[i]}
                fill={COLORS[i]}
                fillOpacity={0.08}
                strokeWidth={2}
                filter="url(#radarGlow)"
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>
 
      {/* Beautiful Legend Bar */}
      <div className="radar-legend">
        {projects.map((p, i) => (
          <div key={p.i} className="radar-legend-item">
            <span 
              className="w-2 h-2 rounded-full ring-2" 
              style={{ 
                backgroundColor: COLORS[i],
                boxShadow: `0 0 10px ${COLORS[i]}40`,
                borderColor: `${COLORS[i]}20`
              }} 
            />
            <span className="text-[9px] font-black text-slate-600 dark:text-slate-200 uppercase tracking-widest">{p.t}</span>
          </div>
        ))}
      </div>
 
      {/* Refined Score Cards Grid */}
      <div className="radar-cards-grid">
        {projects.map((p, i) => {
          const s = calcScores(p);
          return (
            <div
              key={p.i}
              className="radar-project-card"
              style={{ 
                color: COLORS[i],
                borderColor: COLORS[i] + '20', 
                backgroundColor: COLORS[i] + '04'
              }}
            >
              <div className="flex items-center gap-2 mb-2.5 justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <p className="font-black text-[11.5px] tracking-tight truncate max-w-[130px]" style={{ color: COLORS[i] }}>
                    {p.t}
                  </p>
                </div>
                <span className="text-[8px] font-black px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 uppercase tracking-wider">
                  Rating Suite
                </span>
              </div>
              
              <div className="space-y-2">
                {RADAR_AXES.map(({ key, label }) => (
                  <div key={key} className="flex flex-col gap-0.5">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <span>{label}</span>
                      <span className="text-[10px] font-black" style={{ color: COLORS[i] }}>
                        {Math.round(s[key])}
                      </span>
                    </div>
                    <div className="radar-metric-bar">
                      <div 
                        className="radar-metric-progress"
                        style={{ 
                          width: `${s[key]}%`,
                          backgroundColor: COLORS[i]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RadarTab;

