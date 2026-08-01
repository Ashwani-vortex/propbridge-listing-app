import React, { useState, useMemo } from 'react';
import { 
  Play, 
  Cpu, 
  Hourglass, 
  Activity, 
  Database, 
  CheckCircle2, 
  AlertTriangle,
  History,
  Terminal,
  RefreshCw,
  Server,
  Workflow
} from 'lucide-react';

const formatDateTime = (isoStr) => {
  if (!isoStr) return 'N/A';
  if (isoStr.toLowerCase().includes('change')) return isoStr;
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoStr;
  }
};

const QuotaProgress = ({ quota }) => {
  const percent = quota.total > 0 ? Math.min(100, Math.round((quota.used / quota.total) * 100)) : 0;
  
  let barColor = 'bg-amber-500';
  if (quota.status === 'normal' || percent < 40) barColor = 'bg-emerald-500';
  else if (percent > 85 || quota.status === 'warning') barColor = 'bg-rose-500 animate-pulse';

  return (
    <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40">
      <div className="flex justify-between items-center text-xs font-bold">
        <span className="text-slate-700 dark:text-slate-300">{quota.name}</span>
        <span className="text-[#c9a84c]">{percent}%</span>
      </div>
      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div 
          className={`h-full ${barColor} rounded-full transition-all duration-500`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mt-0.5">
        <span>{quota.used.toLocaleString()} / {quota.total.toLocaleString()}</span>
        <span>{quota.unit}</span>
      </div>
    </div>
  );
};

const TaskCard = ({ task, logs }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isLogsExpanded, setIsLogsExpanded] = useState(false);
  const isActive = task.status === 'active';

  const handleRunTask = () => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
    }, 2500); // Simulate manual execution run duration
  };
  
  return (
    <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col gap-4 relative overflow-hidden group">
      {/* Visual Accent for Active States */}
      {isActive && (
        <div className="absolute top-0 left-0 w-1 h-full bg-[#c9a84c] opacity-80" />
      )}
      
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
            isActive ? 'bg-[#c9a84c]/10 text-[#c9a84c]' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
          }`}>
            <Cpu size={18} className={isActive ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h4 className="text-[15px] font-[800] text-slate-800 dark:text-slate-100 leading-tight">
              {task.title}
            </h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-1 leading-snug">
              {task.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button 
            onClick={handleRunTask}
            disabled={isRunning || !isActive}
            className={`p-2 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer ${
              isRunning 
                ? 'bg-[#c9a84c]/10 text-[#c9a84c] border-[#c9a84c]/30'
                : !isActive 
                  ? 'bg-slate-50 dark:bg-slate-800/40 text-slate-350 dark:text-slate-650 border-slate-100 dark:border-slate-800/45 cursor-not-allowed opacity-50'
                  : 'bg-[#fcfaf5] dark:bg-slate-800/40 hover:bg-[#c9a84c]/5 hover:text-[#c9a84c] text-slate-500 dark:text-slate-400 border-[#ece7d9]/40 dark:border-slate-800/50 hover:border-[#c9a84c]/20'
            }`}
            title="Trigger Manual Synchronization"
          >
            <RefreshCw size={13} className={isRunning ? 'animate-spin text-[#c9a84c]' : 'group-hover:rotate-180 transition-transform duration-500'} />
          </button>
          
          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
            isActive 
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border-blue-100/50 dark:border-blue-950/60' 
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/60'
          }`}>
            {task.status}
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      {task.metrics && task.metrics.length > 0 && (
        <div className="grid grid-cols-2 gap-2 bg-[#fcfaf5] dark:bg-slate-800/20 p-2.5 rounded-xl border border-[#ece7d9]/40 dark:border-slate-800/50">
          {task.metrics.map((m, idx) => (
            <div key={idx} className="flex flex-col">
              <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                {m.label}
              </span>
              <span className="text-[14px] font-mono font-black text-slate-700 dark:text-slate-350 mt-0.5">
                {m.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Timing Details Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-50 dark:border-slate-800/30 pt-3 text-[11px] font-semibold text-slate-400">
        <div className="flex items-center gap-1.5">
          <Hourglass size={12} className="text-[#c9a84c]" />
          <span>Interval: <span className="text-slate-650 dark:text-slate-300 font-bold">{task.frequency}</span></span>
        </div>
        <div className="flex gap-4">
          <span>Last Run: <span className="text-slate-600 dark:text-slate-450 font-bold">{formatDateTime(task.last_run)}</span></span>
          <span>Next: <span className="text-slate-500 dark:text-slate-450 font-bold">{formatDateTime(task.next_run)}</span></span>
        </div>
      </div>

      {/* Inline Collapsible Latest Sync Logs */}
      {logs && logs.length > 0 && (
        <div className="border-t border-slate-50 dark:border-slate-800/30 pt-3">
          <button 
            onClick={() => setIsLogsExpanded(!isLogsExpanded)}
            className="flex items-center gap-1.5 text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider hover:text-[#c9a84c] transition-colors"
          >
            <History size={11} className="text-[#c9a84c]/80" />
            <span>Latest Sync History ({logs.length})</span>
            <span className="text-[8px] transition-transform duration-300" style={{ transform: isLogsExpanded ? 'rotate(90deg)' : 'none' }}>►</span>
          </button>
          
          {isLogsExpanded && (
            <div className="mt-2.5 flex flex-col gap-2 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 animate-in fade-in slide-in-from-top-2 duration-300">
              {logs.slice(0, 2).map((log, idx) => (
                <div key={idx} className="flex gap-2 text-[11px] leading-relaxed border-b border-slate-100/40 dark:border-slate-800/20 pb-2 last:border-none last:pb-0">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${log.status === 'success' ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{log.title}</span>
                    <span className="text-slate-450 dark:text-slate-500 leading-normal text-[10px]">{log.message}</span>
                    <span className="text-[9px] text-[#c9a84c] font-bold mt-0.5">{formatDateTime(log.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const QueueDiagnosticsCard = ({ queueStatus }) => {
  const hasFailed = queueStatus.failed > 0;
  
  return (
    <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
      <h3 className="text-sm font-serif font-extrabold text-slate-800 dark:text-slate-100 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Database size={16} className="text-[#c9a84c]" />
          Queue Engine Diagnostics
        </span>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100/40 dark:border-emerald-950/60">
          Redis Online
        </span>
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        {/* Pending Card */}
        <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 flex flex-col justify-between">
          <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Redis Backlog</span>
          <span className={`text-xl font-mono font-black mt-1 ${queueStatus.pending > 0 ? 'text-amber-500' : 'text-slate-700 dark:text-slate-350'}`}>
            {queueStatus.pending}
          </span>
        </div>
        
        {/* Failed Jobs Card */}
        <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 flex flex-col justify-between">
          <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Failed Jobs</span>
          <span className={`text-xl font-mono font-black mt-1 ${hasFailed ? 'text-rose-500' : 'text-slate-700 dark:text-slate-350'}`}>
            {queueStatus.failed}
          </span>
        </div>
      </div>

      {/* Thread Workers */}
      <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 flex flex-col gap-2">
        <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          <span>Active Thread Pool</span>
          <span className="text-[#c9a84c] font-black">{queueStatus.threads} Workers</span>
        </div>
        <div className="flex gap-2 mt-1">
          {Array.from({ length: Math.max(1, queueStatus.threads) }).map((_, i) => (
            <div key={i} className="flex items-center gap-1.5 flex-1 bg-white dark:bg-[#131725] px-2 py-1.5 rounded-lg border border-black/5 dark:border-white/5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono font-black text-slate-500 dark:text-slate-400">Worker-{i+1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AutomationRules = ({ data }) => {
  const summary = useMemo(() => data?.summary || {
    active_tasks: 0,
    total_jobs_run: 0,
    queue_backlog: 0,
    failed_jobs: 0,
    system_status: 'healthy'
  }, [data]);

  const tasks = useMemo(() => data?.tasks || [], [data]);
  
  const queueStatus = useMemo(() => data?.queue_status || {
    pending: 0,
    failed: 0,
    driver: 'redis',
    threads: 2
  }, [data]);

  const apiQuotas = useMemo(() => data?.api_quotas || [], [data]);
  const recentSyncs = useMemo(() => data?.recent_syncs || [], [data]);

  // System status style resolver
  const statusStyle = useMemo(() => {
    switch (summary.system_status?.toLowerCase()) {
      case 'healthy':
        return {
          dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]',
          text: 'text-emerald-600 dark:text-emerald-400'
        };
      case 'degraded':
        return {
          dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse',
          text: 'text-amber-650 dark:text-amber-450'
        };
      case 'critical':
      default:
        return {
          dot: 'bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-ping',
          text: 'text-rose-600 dark:text-rose-450'
        };
    }
  }, [summary.system_status]);

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* System Status */}
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">System Status</span>
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
            <span className={`text-md font-extrabold capitalize ${statusStyle.text}`}>{summary.system_status}</span>
          </div>
        </div>

        {/* Active Crawlers */}
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Active Crawlers</span>
          <span className="text-2xl font-black text-[#c9a84c] mt-2">{summary.active_tasks}</span>
        </div>

        {/* Jobs Run */}
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Jobs Run</span>
          <span className="text-2xl font-black text-slate-800 dark:text-white mt-2">{summary.total_jobs_run}</span>
        </div>

        {/* Backlog */}
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Backlog</span>
          <span className={`text-2xl font-black mt-2 ${summary.queue_backlog > 0 ? 'text-amber-500' : 'text-slate-800 dark:text-white'}`}>
            {summary.queue_backlog}
          </span>
        </div>

        {/* Queue Driver */}
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm col-span-2 md:col-span-1">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Queue Driver</span>
          <div className="flex items-center gap-1.5 mt-2">
            <Server size={14} className="text-blue-500" />
            <span className="text-md font-extrabold text-slate-800 dark:text-white uppercase">{queueStatus.driver}</span>
          </div>
        </div>
      </div>

      {/* 2. Twin Columns Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Configured Sync Tasks */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex flex-col gap-4">
            {tasks.length === 0 ? (
              <div className="text-center p-12 text-slate-500 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                No automatic crawler tasks configured.
              </div>
            ) : (
              tasks.map((task) => {
                // Link specific logs targeting this task ID
                const taskLogs = recentSyncs.filter((log) => log.task_id === task.id);
                return (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    logs={taskLogs}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Engine Diagnostics, API Limits & Sync Logs */}
        <div className="flex flex-col gap-6">
          
          {/* Section: Queue Engine Diagnostics */}
          <QueueDiagnosticsCard queueStatus={queueStatus} />
          
          {/* Section: API Quota Usage */}
          <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
            <h3 className="text-sm font-serif font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Activity size={16} className="text-[#c9a84c]" /> API Gateway Quotas
            </h3>
            <div className="flex flex-col gap-3">
              {apiQuotas.length === 0 ? (
                <p className="text-xs text-slate-400">No active quotas tracked.</p>
              ) : (
                apiQuotas.map((quota, idx) => (
                  <QuotaProgress key={idx} quota={quota} />
                ))
              )}
            </div>
          </div>

          {/* Section: Recent Sync Logs */}
          <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-5 shadow-sm flex flex-col gap-4 flex-1">
            <h3 className="text-sm font-serif font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Terminal size={16} className="text-[#c9a84c]" /> System Sync Logs
            </h3>
            <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto no-scrollbar">
              {recentSyncs.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No crawl logs available yet.
                </div>
              ) : (
                recentSyncs.map((log, idx) => {
                  const isSuccess = log.status === 'success';
                  return (
                    <div key={idx} className="flex gap-3 text-xs leading-relaxed border-b border-slate-50 dark:border-slate-800/40 pb-3 last:border-none last:pb-0">
                      <div className="mt-0.5">
                        {isSuccess ? (
                          <CheckCircle2 size={14} className="text-emerald-500" />
                        ) : (
                          <AlertTriangle size={14} className="text-rose-500 animate-pulse" />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-850 dark:text-slate-200">
                          {log.title}
                        </span>
                        <p className="text-slate-450 dark:text-slate-500 text-[11px] font-medium leading-normal">
                          {log.message}
                        </p>
                        <span className="text-[9px] text-[#c9a84c] font-bold mt-1">
                          {formatDateTime(log.created_at)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>

      <div className="text-center pt-2">
        <p className="text-[11px] text-slate-400 dark:text-[#8892a4] font-medium italic opacity-60">
          Sync triggers complete and logs index in real-time • Drag handles or configure settings from operations dashboard
        </p>
      </div>

    </div>
  );
};

export default AutomationRules;
