import React from 'react';
import { XCircle, AlertTriangle, Bell, ArrowRight, ShieldAlert, CheckCircle, Info } from 'lucide-react';

const formatDateTime = (isoStr) => {
  if (!isoStr) return 'N/A';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoStr;
  }
};

const AlertCard = ({ alert }) => {
  const styles = {
    critical: {
      accent: 'w-1.5 bg-rose-500',
      badge: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
      icon: <XCircle size={16} className="text-rose-500 animate-pulse" />
    },
    warning: {
      accent: 'w-1 bg-amber-500',
      badge: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-450',
      icon: <AlertTriangle size={16} className="text-amber-500" />
    },
    info: {
      accent: 'w-1 bg-blue-500',
      badge: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
      icon: <Info size={16} className="text-blue-500" />
    }
  };

  const alertType = alert.severity?.toLowerCase() || 'info';
  const style = styles[alertType] || styles.info;
  const isResolved = !!alert.resolved;

  return (
    <div className={`bg-white dark:bg-[#1a1f33] border ${isResolved ? 'opacity-55 border-slate-200 dark:border-white/5' : 'border-black/5 dark:border-white/5'} rounded-[16px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      <div className="flex items-stretch h-full">
        <div className={`shrink-0 ${style.accent}`} />
        <div className="p-4 flex-1 flex items-start gap-4">
          <div className="mt-0.5 flex items-center justify-center">
            {style.icon}
          </div>
          
          <div className="flex flex-col gap-1.5 flex-1">
            <div className="flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase ${style.badge}`}>
                {alert.severity || 'Info'}
              </span>
              <span className="text-[10px] text-slate-405 dark:text-[#8892a4] font-bold">
                {formatDateTime(alert.timestamp || alert.time || alert.created_at)}
              </span>
            </div>
            
            <div className="flex flex-col">
              <h4 className="text-[14px] font-[800] text-slate-800 dark:text-slate-200 leading-tight">
                {alert.message || alert.title || 'System Notification'}
              </h4>
              {(alert.description || alert.desc) && (
                <p className="text-[12px] text-slate-400 dark:text-slate-500 font-medium leading-normal mt-1 leading-snug">
                  {alert.description || alert.desc}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OpsAlerts = ({ data }) => {
  // Ultra-robust adapters to prevent UI crashes under any API response structures
  let alertList = [];
  let summary = {
    total: 0,
    critical: 0,
    warning: 0,
    info: 0
  };

  if (Array.isArray(data)) {
    alertList = data;
    summary.total = data.length;
    data.forEach(a => {
      const s = a.severity?.toLowerCase();
      if (s === 'critical') summary.critical++;
      else if (s === 'warning') summary.warning++;
      else summary.info++;
    });
  } else if (data && typeof data === 'object') {
    alertList = data.data || [];
    summary = { ...summary, ...data.summary };
  }

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. Alerts Status Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Active Notifications</span>
          <span className="text-2xl font-black text-slate-850 dark:text-white mt-2">{summary.total}</span>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Critical Issues</span>
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`text-2xl font-black ${summary.critical > 0 ? 'text-rose-500 animate-pulse' : 'text-slate-300 dark:text-slate-650'}`}>
              {summary.critical}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">System Warnings</span>
          <span className={`text-2xl font-black mt-2 ${summary.warning > 0 ? 'text-amber-500' : 'text-slate-300 dark:text-slate-650'}`}>
            {summary.warning}
          </span>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Info Logs</span>
          <span className="text-2xl font-black text-blue-500 mt-2">{summary.info}</span>
        </div>
      </div>

      {/* 2. List of Notifications */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          {/* <div> */}
            {/* <h3 className="text-lg font-serif font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShieldAlert size={20} className="text-[#c9a84c]" /> System Alerts & Logs
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Real-time alerts, gateway sync statuses, and server diagnostics log.</p>
          </div> */}
          {/* {alertList.length > 0 && (
            <button className="text-[11px] font-black text-[#c9a84c] hover:underline uppercase tracking-wider cursor-pointer">
              Mark all read
            </button>
          )} */}
        </div>

        <div className="flex flex-col gap-3">
          {alertList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-[#1a1f33] p-8 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4 animate-in zoom-in duration-500">
                <CheckCircle size={24} />
              </div>
              <h4 className="text-md font-extrabold text-slate-800 dark:text-slate-200 leading-tight">No active alerts to display</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1.5 max-w-[320px] leading-relaxed">
                Excellent! All external real estate portal gateways, background cron crawlers, and API endpoints are synchronized and fully operational.
              </p>
            </div>
          ) : (
            alertList.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))
          )}
        </div>
      </div>

      <div className="mt-2 flex justify-center">
        {/* <button className="text-[11px] font-black text-slate-400 dark:text-[#8892a4] hover:text-[#c9a84c] dark:hover:text-[#c9a84c] transition-all flex items-center gap-2 group cursor-pointer bg-transparent border-none">
          <span>VIEW SYSTEM AUDIT HISTORY</span>
          <div className="w-5 h-5 rounded-full bg-slate-105 dark:bg-white/5 flex items-center justify-center group-hover:translate-x-1 transition-transform">
            <ArrowRight size={10} />
          </div>
        </button> */}
      </div>

    </div>
  );
};

export default OpsAlerts;
