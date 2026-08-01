import React from 'react';
import { Globe, RefreshCw, CheckCircle, AlertTriangle, Activity, Wifi, ShieldAlert, Cpu } from 'lucide-react';

const formatDateTime = (isoStr) => {
  if (!isoStr) return 'Never';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return isoStr;
  }
};

const PortalCard = ({ portal }) => {
  const status = portal.status?.toLowerCase();
  const isHealthy = status === 'healthy';
  const isPending = status === 'pending';
  const isDisabled = status === 'disabled';

  let statusColor = 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800/40 dark:text-slate-500 dark:border-slate-800/60';
  if (isHealthy) statusColor = 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
  else if (isPending) statusColor = 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
  else if (status === 'critical') statusColor = 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20';

  const metrics = portal.metrics || { pushed: 0, pending: 0, failed: 0 };
  const latency = portal.latency !== undefined ? portal.latency : 0;

  return (
    <div className="portal-card bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isHealthy ? 'bg-[#c9a84c]/10 text-[#c9a84c]' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}>
              <Globe size={18} className={isHealthy ? 'animate-pulse' : ''} />
            </div>
            <div className="flex flex-col">
              <h4 className="text-[15px] font-[800] text-slate-800 dark:text-slate-100 font-serif leading-none transition-colors">
                {portal.name}
              </h4>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1.5 transition-colors">
                {portal.id === 'website' ? 'Internal XML feed' : 'API Realtime channel'}
              </span>
            </div>
          </div>
          
          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${statusColor}`}>
            {portal.status}
          </span>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-2 gap-y-4 gap-x-2 pb-5 border-b border-dashed border-slate-100 dark:border-slate-800/80">
          <HealthStat label="Pushed" value={metrics.pushed} color="text-slate-800 dark:text-slate-200" />
          <HealthStat label="Uptime" value={`${portal.uptime}%`} color="text-emerald-500" />
          <HealthStat label="Pending" value={metrics.pending} color="text-amber-500" />
          <HealthStat label="Latency" value={isDisabled || latency === 0 ? 'N/A' : `${latency}ms`} color={latency > 100 ? 'text-amber-500' : 'text-blue-500'} />
        </div>
      </div>

      {/* Footer Details */}
      <div className="flex items-center justify-between mt-5 text-[11px] font-semibold text-slate-400">
        <div className="flex items-center gap-1.5">
          <RefreshCw size={12} className={isHealthy ? 'animate-spin-slow text-emerald-400' : 'text-slate-300'} />
          <span className="leading-none">Synced: <span className="text-slate-650 dark:text-slate-400 font-bold">{formatDateTime(portal.last_sync)}</span></span>
        </div>
        
        {/* <button className="text-[10px] font-black text-[#c9a84c] hover:text-[#b3933d] transition-colors uppercase tracking-widest cursor-pointer">
          Logs Feed
        </button> */}
      </div>
    </div>
  );
};

const HealthStat = ({ label, value, color }) => (
  <div className="flex flex-col">
    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 transition-colors">{label}</span>
    <span className={`text-[17px] font-bold font-mono leading-none ${color}`}>{value}</span>
  </div>
);

const PortalHealthCards = ({ data }) => {
  // Safe-guards and adapters for both array and object payloads
  let portalList = [];
  let summary = {
    overall_status: "Healthy",
    total_portals: 0,
    active_portals: 0,
    total_listings_pushed: 0,
    failed_pushes: 0
  };

  if (Array.isArray(data)) {
    portalList = data;
  } else if (data && typeof data === 'object') {
    portalList = data.portals || [];
    summary = { ...summary, ...data.summary };
  }

  if (portalList.length === 0) {
    return (
      <div className="w-full text-center py-16 text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-[#1a1f33]">
        No portal connection telemetry available.
      </div>
    );
  }

  const isOverallHealthy = summary.overall_status?.toLowerCase() === 'healthy';

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
      <style>{`
        .portal-card {
          transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.25s ease;
        }
        .portal-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.08);
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* 1. Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Portal Network</span>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${isOverallHealthy ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <span className="text-md font-extrabold text-slate-800 dark:text-white capitalize">{summary.overall_status}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Active Gateways</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-2xl font-black text-[#c9a84c]">{summary.active_portals}</span>
            <span className="text-[11px] text-slate-400 font-semibold">/ {summary.total_portals} configured</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Total Pushed</span>
          <span className="text-2xl font-black text-slate-800 dark:text-white mt-2">{summary.total_listings_pushed}</span>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Failed Pushes</span>
          <span className={`text-2xl font-black mt-2 ${summary.failed_pushes > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-450'}`}>
            {summary.failed_pushes}
          </span>
        </div>
      </div>

      {/* 2. Portal Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
        {portalList.map((portal) => (
          <PortalCard key={portal.id} portal={portal} />
        ))}
      </div>
    </div>
  );
};

export default PortalHealthCards;
