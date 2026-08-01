import React, { useState } from 'react';
import { useOpsAuditLogsQuery } from '../../hooks/queries/useOpsQueries';
import { 
  Loader2, RefreshCw, Search, ChevronLeft, ChevronRight, 
  History, Eye, Download, User, Laptop
} from 'lucide-react';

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

const AuditChangeRow = ({ field, oldVal, newVal }) => {
  const formatValue = (val) => {
    if (val === null || val === undefined) return 'null';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  };

  return (
    <div className="grid grid-cols-[1fr_2fr_2fr] gap-2 py-1.5 border-b border-slate-100 dark:border-white/5 last:border-0 text-xs">
      <span className="font-bold text-slate-500 dark:text-slate-400 capitalize">{field.replace('_', ' ')}</span>
      <span className="text-rose-500 line-through bg-rose-50 dark:bg-rose-500/5 px-1.5 py-0.5 rounded truncate font-mono">
        {formatValue(oldVal)}
      </span>
      <span className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-500/5 px-1.5 py-0.5 rounded truncate font-mono">
        {formatValue(newVal)}
      </span>
    </div>
  );
};

const AuditLogRow = ({ log }) => {
  const [expanded, setExpanded] = useState(false);
  const action = log.action || 'unknown.action';
  const hasChanges = log.changes && typeof log.changes === 'object' && Object.keys(log.changes).length > 0;

  return (
    <div className="py-4 border-b border-slate-100 dark:border-white/5 last:border-0 group transition-all">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Timestamp */}
        <div className="md:col-span-2 text-slate-400 dark:text-slate-500 font-bold text-xs font-mono">
          {formatDateTime(log.created_at)}
        </div>

        {/* Action Type Badge */}
        <div className="md:col-span-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#ccab59]/10 text-[#ccab59] text-[10px] font-black uppercase tracking-wider border border-[#ccab59]/20 truncate max-w-full">
            {action}
          </span>
        </div>

        {/* Description / Metadata */}
        <div className="md:col-span-5 text-slate-650 dark:text-slate-300 font-medium text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Operation on target UUID</span>
            <span className="font-mono text-amber-500 font-bold">{log.resource_id}</span>
          </div>
          {log.ip_address && (
            <div className="text-[10px] text-slate-400 dark:text-slate-550 mt-1 flex items-center gap-2">
              <span>IP: <span className="font-mono">{log.ip_address}</span></span>
              <span>·</span>
              <span className="truncate max-w-[180px]">{log.user_agent || 'Unknown Client'}</span>
            </div>
          )}
        </div>

        {/* Actor */}
        <div className="md:col-span-2 text-right">
          <div className="text-[12px] font-extrabold text-slate-800 dark:text-white capitalize">
            {log.user?.name || 'System Worker'}
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500">
            {log.user?.email || 'automated@propbridge.ae'}
          </div>
        </div>
      </div>

      {/* Accordion Differential Changes Panel */}
      {hasChanges && (
        <div className="mt-2.5 pl-0 md:pl-[16.6%]">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-[10px] font-black text-[#ccab59] hover:text-[#b0914c] uppercase tracking-wider bg-transparent border-none cursor-pointer p-0"
          >
            <Eye size={11} />
            {expanded ? 'Hide Audit Log Differential' : `View Audit Log Differential (${Object.keys(log.changes).length} changes)`}
          </button>
          
          {expanded && (
            <div className="mt-3 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/50 dark:border-white/5 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-[1fr_2fr_2fr] gap-2 mb-2 pb-1.5 border-b border-slate-200 dark:border-white/5 text-[9px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-wider">
                <span>Field</span>
                <span>Before Change</span>
                <span>After Change</span>
              </div>
              <div className="flex flex-col gap-1">
                {Object.entries(log.changes).map(([field, values]) => (
                  <AuditChangeRow 
                    key={field} 
                    field={field} 
                    oldVal={values?.old} 
                    newVal={values?.new} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AuditLog = () => {
  const [params, setParams] = useState({ page: 1, search: '', action: '' });
  const { data: response, isLoading, isFetching } = useOpsAuditLogsQuery(params, true);

  const logsList = response?.data || [];
  const meta = response?.meta || { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
  const filterList = response?.filters?.actions || [];

  const handleSearchChange = (val) => {
    setParams(p => ({ ...p, page: 1, search: val }));
  };

  const handleActionChange = (action) => {
    setParams(p => ({ ...p, page: 1, action }));
  };

  const handlePageChange = (newPage) => {
    setParams(p => ({ ...p, page: newPage }));
  };

  const handleExportCsv = () => {
    const queryParams = new URLSearchParams({
      action: params.action,
      search: params.search
    }).toString();
    
    const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    window.location.href = `${BASE_URL}/ops/audit-logs/export?${queryParams}`;
  };

  return (
    <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header and Controls */}
      <div className="px-8 py-6 border-b border-slate-100 dark:border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-slate-900 dark:text-white font-serif font-bold text-xl flex items-center gap-2">
            <History className="text-[#ccab59]" size={22} /> Audit Trail Log
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">Real-time enterprise compliance auditing, broker operations, and state-change history.</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportCsv}
            className="px-4 py-2 bg-[#ccab59]/10 text-[#ccab59] hover:bg-[#ccab59]/20 transition-all rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border-none cursor-pointer"
          >
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-8 pb-0 flex flex-col sm:flex-row gap-4 items-center">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search audit trail by actor name or target resource UUID..."
            value={params.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 rounded-xl text-xs font-bold focus:ring-[3px] focus:ring-[#ccab59]/10 focus:border-[#ccab59]/40 transition-all outline-none text-slate-800 dark:text-white placeholder:text-slate-400"
          />
        </div>

        {/* Action Dropdown */}
        <select 
          value={params.action}
          onChange={(e) => handleActionChange(e.target.value)}
          className="w-full sm:w-56 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 rounded-xl px-4 py-2.5 text-xs font-bold focus:outline-none text-slate-800 dark:text-white cursor-pointer"
        >
          <option value="">All Events</option>
          {filterList.map((action) => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>
      </div>

      {/* Logs Table Area */}
      <div className="p-8 relative min-h-[300px]">
        {/* Loadings */}
        {(isLoading || isFetching) && (
          <div className="absolute inset-0 bg-white/60 dark:bg-[#1a1f33]/60 z-10 flex items-center justify-center rounded-2xl">
            <div className="flex items-center gap-2.5 text-[#ccab59]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-xs font-black uppercase tracking-widest">Loading Logs Database...</span>
            </div>
          </div>
        )}

        <div className="space-y-1">
          {logsList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-450 dark:text-slate-500">
              <div className="w-12 h-12 rounded-full bg-[#ccab59]/10 flex items-center justify-center text-[#ccab59] mb-3 mx-auto">
                <History size={20} />
              </div>
              <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-200">No matching logs found</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[280px] leading-relaxed mx-auto">
                No telemetry matches the search. Verify search keywords or reset filter conditions.
              </p>
            </div>
          ) : (
            logsList.map((log) => (
              <AuditLogRow key={log.id} log={log} />
            ))
          )}
        </div>
      </div>

      {/* Pagination Controls Footer */}
      {meta.last_page > 1 && (
        <div className="px-8 py-5 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-xs text-slate-400 font-semibold">
            Showing <span className="text-slate-700 dark:text-slate-350">{meta.from}</span> to <span className="text-slate-700 dark:text-slate-350">{meta.to}</span> of <span className="text-[#ccab59] font-black">{meta.total}</span> audit logs
          </span>

          <div className="flex gap-2">
            <button 
              disabled={params.page === 1}
              onClick={() => handlePageChange(params.page - 1)}
              className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 hover:bg-slate-105 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-650 dark:text-slate-450 transition cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="flex items-center px-3 text-xs font-black text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-white/5">
              Page {params.page} of {meta.last_page}
            </span>
            <button 
              disabled={params.page === meta.last_page}
              onClick={() => handlePageChange(params.page + 1)}
              className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 hover:bg-slate-105 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-650 dark:text-slate-450 transition cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default AuditLog;
