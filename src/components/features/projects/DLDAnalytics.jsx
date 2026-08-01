import React, { useState, useEffect, useMemo } from 'react';
import { getDldAnalytics } from '../../../services/dldAnalyticsService';

/* ── tiny helpers ─────────────────────────────────────────── */
const fmt = (n) => Number(n || 0).toLocaleString();

const MortgageBadge = ({ pct }) => {
  if (pct === 0) return <span className="text-vw-subtext text-[12px] transition-colors">0%</span>;
  const color =
    pct >= 30
      ? 'bg-red-500/10 text-red-500 border-red-500/20'
      : pct >= 15
        ? 'bg-orange-500/10 text-orange-500 border-orange-500/20'
        : 'bg-vw-input text-vw-subtext border-vw-border';
  return (
    <span className={`inline-block px-2 py-[2px] rounded-md text-[11px] font-[700] border transition-colors ${color}`}>
      {pct}%
    </span>
  );
};

/* ── stat card ────────────────────────────────────────────── */
const StatCard = ({ value, label, color }) => (
  <div className="bg-vw-card rounded-2xl border border-vw-border px-5 py-4 shadow-sm transition-all duration-300">
    <p className={`text-[22px] sm:text-[26px] font-[800] leading-tight ${color}`}>{value}</p>
    <p className="text-[12px] text-vw-subtext mt-1 font-[600] transition-colors">{label}</p>
  </div>
);

/* ── main component ───────────────────────────────────────── */
const DLDAnalytics = () => {
  const [stats, setStats] = useState({});
  const [priceDistribution, setPriceDistribution] = useState([]);
  const [roomDemand, setRoomDemand] = useState([]);
  const [topAreas, setTopAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await getDldAnalytics({
          start_date: '2026-04-20',
          end_date: '2026-05-20',
        });
        if (active) {
          if (response.stats && Object.keys(response.stats).length > 0) {
            setStats(response.stats);
          }
          if (response.priceDistribution && response.priceDistribution.length > 0) {
            setPriceDistribution(response.priceDistribution);
          }
          if (response.roomDemand && response.roomDemand.length > 0) {
            setRoomDemand(response.roomDemand);
          }
          if (response.topAreas && response.topAreas.length > 0) {
            setTopAreas(response.topAreas);
          }
          setError(null);
        }
      } catch (err) {
        console.error('[DLDAnalytics] Failed to fetch dynamic analytics:', err);
        if (active) {
          setError(err.message || 'Failed to connect to live feed');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const maxPriceCount = useMemo(() => {
    if (!priceDistribution || priceDistribution.length === 0) return 1;
    return Math.max(...priceDistribution.map(d => d.count), 1);
  }, [priceDistribution]);

  const maxRoomCount = useMemo(() => {
    if (!roomDemand || roomDemand.length === 0) return 1;
    return Math.max(...roomDemand.map(d => d.count), 1);
  }, [roomDemand]);

  const statCards = useMemo(() => {
    const s = stats || {};
    return [
      { value: fmt(s.totalTransactions), label: 'Total Transactions', color: 'text-brand-primary' },
      { value: fmt(s.sales), label: 'Sales', color: 'text-blue-500' },
      { value: fmt(s.offPlanSales), label: 'Off-Plan Sales', color: 'text-emerald-500' },
      { value: fmt(s.readySales), label: 'Ready Sales', color: 'text-purple-500' },
      { value: fmt(s.mortgages), label: 'Mortgages', color: 'text-brand-primary' },
      { value: s.totalValueB !== undefined ? `AED ${s.totalValueB}B` : 'AED 0B', label: 'Total Value', color: 'text-blue-500' },
      { value: s.avgTransactionM !== undefined ? `AED ${s.avgTransactionM}M` : 'AED 0M', label: 'Avg Transaction', color: 'text-blue-500' },
      { value: s.freeholdPct !== undefined ? `${s.freeholdPct}%` : '0%', label: 'Freehold %', color: 'text-emerald-500' },
      { value: s.residentialPct !== undefined ? `${s.residentialPct}%` : '0%', label: 'Residential %', color: 'text-purple-500' },
      { value: fmt(s.areasTracked), label: 'Areas Tracked', color: 'text-brand-primary' },
    ];
  }, [stats]);

  if (loading && Object.keys(stats).length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-brand-primary">
        <svg className="animate-spin h-8 w-8" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-xs font-bold uppercase tracking-wider text-vw-subtext">Fetching DLD Analytics...</span>
      </div>
    );
  }

  if (error && Object.keys(stats).length === 0) {
    return (
      <div className="py-16 text-center text-red-500 bg-vw-card border border-vw-border rounded-2xl p-8">
        <p className="font-semibold">Failed to load DLD Analytics data</p>
        <p className="text-sm text-vw-subtext mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* ── Stat Cards Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {statCards.map((c, i) => (
          <StatCard key={i} value={c.value} label={c.label} color={c.color} />
        ))}
      </div>

      {/* ── Price Distribution ── */}
      <div className="bg-vw-card rounded-2xl border border-vw-border p-6 shadow-sm transition-all duration-300">
        <h3 className="text-[16px] font-[700] text-vw-text mb-6 transition-colors">
          Off-Plan Price Distribution
        </h3>
        <div className="flex items-end gap-4 sm:gap-6 h-[180px]">
          {priceDistribution.map((bar) => {
            const heightPct = (bar.count / maxPriceCount) * 100;
            return (
              <div key={bar.range} className="flex flex-col items-center flex-1 gap-1 h-full justify-end">
                {/* count label */}
                <span className="text-[11px] font-[700] text-vw-subtext mb-1 transition-colors">
                  {fmt(bar.count)}
                </span>
                {/* bar */}
                <div
                  className="w-full rounded-t-lg bg-gradient-to-b from-brand-primary to-brand-primary-hover"
                  style={{
                    height: `${heightPct}%`,
                    minHeight: '4px',
                  }}
                />
                {/* label */}
                <span className="text-[10px] sm:text-[11px] text-vw-subtext mt-1 font-[600] transition-colors">
                  {bar.range}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Room Type Demand ── */}
      <div className="bg-vw-card rounded-2xl border border-vw-border p-6 shadow-sm transition-all duration-300">
        <h3 className="text-[16px] font-[700] text-vw-text mb-5 transition-colors">
          Off-Plan Room Type Demand
        </h3>
        <div className="flex flex-col gap-3">
          {roomDemand.map((row, idx) => {
            const widthPct = (row.count / maxRoomCount) * 100;
            const opacity = Math.max(0.3, row.count / maxRoomCount);
            return (
              <div key={row.room} className="flex items-center gap-3">
                <span className="text-[12px] text-vw-subtext w-14 text-right flex-shrink-0 font-[600] transition-colors">
                  {row.room}
                </span>
                <div className="flex-1 h-8 bg-vw-bg rounded-md overflow-hidden transition-colors duration-300">
                  <div
                    className="h-full rounded-md flex items-center justify-end pr-3 transition-all duration-700"
                    style={{
                      width: `${Math.max(widthPct, 0.5)}%`,
                      background: `linear-gradient(90deg, rgba(99,102,241,${opacity}) 0%, rgba(139,92,246,${opacity}) 100%)`,
                    }}
                  />
                </div>
                <span className="text-[12px] font-[800] text-vw-text w-12 text-right flex-shrink-0 transition-colors">
                  {fmt(row.count)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Top 20 Areas by Sales Volume ── */}
      <div className="bg-vw-card rounded-2xl border border-vw-border shadow-sm overflow-hidden transition-all duration-300">
        <div className="px-6 py-4 border-b border-vw-border transition-colors">
          <h3 className="text-[16px] font-[700] text-vw-text transition-colors">
            Top 20 Areas by Sales Volume
          </h3>
        </div>

        {/* Table — scrolls horizontally on small screens */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-vw-border transition-colors">
                <th className="text-left px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider w-8 transition-colors">#</th>
                <th className="text-left px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Area</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Sales</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Off-Plan</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Avg/sqft</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Avg Price</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Mortgage %</th>
                <th className="text-right px-4 py-3 text-[11px] font-[700] text-vw-subtext uppercase tracking-wider transition-colors">Top Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vw-border transition-colors">
              {topAreas.map((row) => (
                <tr
                  key={row.rank}
                  className="hover:bg-brand-primary/5 transition-colors"
                >
                  {/* rank */}
                  <td className="px-4 py-3.5">
                    <span className={`text-[13px] font-[800] ${row.rank <= 3
                        ? 'text-brand-primary'
                        : 'text-vw-subtext'
                      }`}>
                      {row.rank}
                    </span>
                  </td>

                  {/* area name */}
                  <td className="px-4 py-3.5">
                    <span className="text-[13px] font-[700] text-vw-text tracking-wide transition-colors">
                      {row.area}
                    </span>
                  </td>

                  {/* sales */}
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-[13px] font-[800] text-blue-500">
                      {fmt(row.sales)}
                    </span>
                  </td>

                  {/* off-plan */}
                  <td className="px-4 py-3.5 text-right">
                    <span className={`text-[13px] font-[800] ${row.offPlan > 0
                        ? 'text-emerald-500'
                        : 'text-vw-subtext'
                      }`}>
                      {fmt(row.offPlan)}
                    </span>
                  </td>

                  {/* avg/sqft */}
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-[13px] font-[600] text-vw-subtext transition-colors">
                      {row.avgSqft}
                    </span>
                  </td>

                  {/* avg price */}
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-[13px] font-[800] text-brand-primary transition-colors">
                      {row.avgPrice}
                    </span>
                  </td>

                  {/* mortgage % */}
                  <td className="px-4 py-3.5 text-right">
                    <MortgageBadge pct={row.mortgagePct} />
                  </td>

                  {/* top room */}
                  <td className="px-4 py-3.5 text-right">
                    <span className="text-[12px] text-vw-subtext font-[600] transition-colors">
                      {row.topRoom}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-vw-border text-center transition-colors">
          <p className="text-[12px] text-vw-subtext font-[500] transition-colors">
            Source: Dubai Land Department · {fmt(stats.totalTransactions)} transactions · Data as of {stats.dataAsOf || 'N/A'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DLDAnalytics;
