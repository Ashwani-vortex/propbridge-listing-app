import React from 'react';
import TableTab from './TableTab';
import RadarTab from './RadarTab';
import { calcScores, COLORS } from './CompareHelpers';

const ComparisonPrintView = ({ projects, weights }) => {
  // Recalculate weights inside the print view to render the exact static scores
  const scored = projects.map(p => {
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

  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const best = sorted[0];

  return (
    <div className="print-only-view">
      {/* Dynamic Style Sheet with high fidelity print rules */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: #ffffff !important;
            color: #0f172a !important;
            font-family: 'Inter', system-ui, sans-serif !important;
          }
          
          .print-only-view {
            display: block !important;
            width: 100% !important;
            padding: 1.5cm !important;
            background: #ffffff !important;
          }

          .print-page {
            page-break-after: always !important;
            display: block !important;
            position: relative;
            box-sizing: border-box;
            background: #ffffff !important;
          }

          .print-page:last-child {
            page-break-after: avoid !important;
          }

          /* Branded Cover Page */
          .print-cover {
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding-bottom: 2cm;
          }

          .cover-logo-wrapper {
            margin-top: 3cm;
            display: flex;
            align-items: center;
            gap: 1rem;
          }

          .cover-logo {
            width: 64px;
            height: 64px;
            background: #ccab59;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-size: 28px;
            font-weight: 900;
          }

          .cover-title {
            font-size: 48px;
            font-weight: 900;
            line-height: 1.1;
            color: #0f172a;
            letter-spacing: -0.03em;
            margin-top: 1.5cm;
          }

          .cover-subtitle {
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.15em;
            color: #ccab59;
            margin-top: 0.5cm;
          }

          .cover-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 1.5rem;
            margin-top: 3cm;
          }

          .cover-card {
            border-radius: 20px;
            border: 1px solid #e2e8f0;
            padding: 1rem;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .cover-card-image {
            height: 100px;
            border-radius: 12px;
            object-cover: cover;
            width: 100%;
            background: #cbd5e1;
          }

          .cover-card-title {
            font-size: 13px;
            font-weight: 800;
            color: #1e293b;
          }

          .cover-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid #e2e8f0;
            padding-top: 1rem;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #94a3b8;
          }

          /* Standard Headers & Subheadings */
          .section-title-wrap {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
            border-bottom: 2px solid #f1f5f9;
            padding-bottom: 0.75rem;
          }

          .section-indicator {
            width: 6px;
            height: 28px;
            background: #ccab59;
            border-radius: 99px;
          }

          .section-title {
            font-size: 22px;
            font-weight: 900;
            color: #0f172a;
            letter-spacing: -0.02em;
          }

          /* Static Suitability Layout */
          .print-suitability-container {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }

          .print-weights-summary {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            padding: 1.25rem 1.5rem;
            margin-bottom: 1rem;
          }

          .print-weight-pill {
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #475569;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .print-weight-pill span {
            color: #ccab59;
            font-weight: 900;
          }

          .print-match-card {
            border: 1px solid #f3e8c1;
            background: #fdf8e9;
            border-radius: 24px;
            padding: 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
          }

          .print-match-left {
            display: flex;
            align-items: center;
            gap: 1.25rem;
          }

          .print-match-image {
            width: 64px;
            height: 64px;
            border-radius: 14px;
            object-fit: cover;
            border: 2px solid #ffffff;
            box-shadow: 0 4px 10px rgba(0,0,0,0.05);
          }

          .print-match-title {
            font-size: 18px;
            font-weight: 900;
            color: #1e293b;
            margin-bottom: 0.25rem;
          }

          .print-match-badge {
            font-size: 10px;
            font-weight: 800;
            color: #ccab59;
            text-transform: uppercase;
            letter-spacing: 0.08em;
          }

          .print-match-score-box {
            background: #ffffff;
            border: 1px solid rgba(204,171,89,0.3);
            border-radius: 16px;
            padding: 0.75rem 1.25rem;
            text-align: center;
          }

          .print-match-score-num {
            font-size: 32px;
            font-weight: 900;
            color: #ccab59;
            line-height: 1;
          }

          .print-match-score-lbl {
            font-size: 8px;
            font-weight: 800;
            text-transform: uppercase;
            color: #94a3b8;
            letter-spacing: 0.05em;
          }

          /* Static Suitability Bar */
          .print-suitability-row {
            display: flex;
            align-items: center;
            gap: 1.5rem;
            margin-bottom: 1rem;
          }

          .print-suitability-name {
            width: 140px;
            font-size: 12px;
            font-weight: 800;
            color: #475569;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .print-suitability-track {
            flex-grow: 1;
            height: 10px;
            background: #f1f5f9;
            border-radius: 99px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
          }

          .print-suitability-fill {
            height: 100%;
            border-radius: 99px;
          }

          .print-suitability-val {
            width: 45px;
            text-align: right;
            font-size: 13px;
            font-weight: 900;
            color: #1e293b;
          }

          /* Table Tab Print Adjustments */
          .print-only-view table {
            width: 100% !important;
            border-collapse: collapse !important;
            font-size: 11px !important;
          }

          .print-only-view th, .print-only-view td {
            padding: 8px 10px !important;
            border-bottom: 1px solid #e2e8f0 !important;
            background: transparent !important;
            color: #334155 !important;
          }

          .print-only-view th {
            font-weight: 900 !important;
            color: #0f172a !important;
          }

          .print-only-view tr {
            background: transparent !important;
          }
          
          .no-print {
            display: none !important;
          }
          
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}} />

      {/* PAGE 1: COVER PAGE */}
      <div className="print-page print-cover">
        <div className="cover-logo-wrapper">
          <div className="cover-logo">VW</div>
          <span className="font-extrabold text-[15px] text-slate-400 uppercase tracking-widest">
            VortexWeb Intelligence
          </span>
        </div>

        <div>
          <h1 className="cover-title">
            Property Comparison<br />
            & Suitability Analysis
          </h1>
          <p className="cover-subtitle">
            Premium Real Estate Benchmarks Report
          </p>
          
          <div className="cover-grid">
            {projects.map((p, i) => (
              <div key={p.i} className="cover-card">
                <img 
                  src={p.cv} 
                  alt={p.t} 
                  className="cover-card-image"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'; }}
                />
                <span className="cover-card-title truncate">{p.t}</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider truncate">
                  {p.d}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="cover-footer">
          <span>Client Advisory Services</span>
          <span>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span>Confidential</span>
        </div>
      </div>

      {/* PAGE 2: FEATURE COMPARISON TABLE */}
      <div className="print-page py-8">
        <div className="section-title-wrap">
          <div className="section-indicator" />
          <h2 className="section-title">Feature-by-Feature Benchmark</h2>
        </div>
        <div className="border border-slate-200 rounded-2xl overflow-hidden mb-12">
          <TableTab projects={projects} />
        </div>
        <div className="cover-footer">
          <span>VortexWeb Real Estate Intelligence</span>
          <span>Benchmark Suite</span>
          <span>Page 2 of 4</span>
        </div>
      </div>

      {/* PAGE 3: RADAR CHART VISUAL ANALYSIS */}
      <div className="print-page py-8">
        <div className="section-title-wrap">
          <div className="section-indicator" style={{ backgroundColor: '#3b82f6' }} />
          <h2 className="section-title">Market Positioning Radar</h2>
        </div>
        <p className="text-[13px] text-slate-500 mb-8 leading-relaxed max-w-2xl">
          Visual positioning graph charting location ratings, investment metrics, area dimensions, payment schedules, and developer track records simultaneously.
        </p>
        
        <div className="border border-slate-100 rounded-3xl p-4 bg-slate-50/50 mb-12">
          <RadarTab projects={projects} />
        </div>
        
        <div className="cover-footer">
          <span>VortexWeb Real Estate Intelligence</span>
          <span>Dimensional Positioning</span>
          <span>Page 3 of 4</span>
        </div>
      </div>

      {/* PAGE 4: WEIGHTED SUITABILITY BREAKDOWN */}
      <div className="print-page py-8">
        <div className="section-title-wrap">
          <div className="section-indicator" style={{ backgroundColor: '#10b981' }} />
          <h2 className="section-title">Weighted Suitability Assessment</h2>
        </div>
        <p className="text-[13px] text-slate-500 mb-6 leading-relaxed max-w-2xl">
          Dynamic analysis calculating final match confidence factors based on tailored user parameter significance.
        </p>

        <div className="print-suitability-container mb-12">
          {/* Current Priorities Weights */}
          <div className="print-weights-summary">
            {Object.entries(weights).map(([k, v]) => (
              <div key={k} className="print-weight-pill">
                {k}: <span>{v}/10</span>
              </div>
            ))}
          </div>

          {/* Highlight Card */}
          {best && (
            <div className="print-match-card">
              <div className="print-match-left">
                <img 
                  src={best.project.cv} 
                  alt={best.project.t} 
                  className="print-match-image"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=200'; }}
                />
                <div>
                  <p className="print-match-badge">Top Suitability Score</p>
                  <p className="print-match-title">{best.project.t}</p>
                  <p className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wider">{best.project.d}</p>
                </div>
              </div>
              <div className="print-match-score-box">
                <div className="print-match-score-num">{best.score}%</div>
                <div className="print-match-score-lbl">Weighted Confidence</div>
              </div>
            </div>
          )}

          {/* Suitability scores breakdown */}
          <div className="space-y-4 px-4">
            {sorted.map(({ project, score }, idx) => (
              <div key={project.i} className="print-suitability-row">
                <span className="print-suitability-name">{project.t}</span>
                <div className="print-suitability-track">
                  <div 
                    className="print-suitability-fill"
                    style={{ 
                      width: `${score}%`, 
                      backgroundColor: idx === 0 ? '#ccab59' : '#94a3b8' 
                    }}
                  />
                </div>
                <span className="print-suitability-val">{score}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cover-footer">
          <span>VortexWeb Real Estate Intelligence</span>
          <span>Confidence Report</span>
          <span>Page 4 of 4</span>
        </div>
      </div>
    </div>
  );
};

export default ComparisonPrintView;

