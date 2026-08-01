import React, { useState } from 'react';
import { 
  History, Search, Download, ChevronLeft, ChevronRight, 
  User, ShieldAlert, Cpu, ArrowRight, Laptop, Activity, Globe, Eye
} from 'lucide-react';

const formatDateTime = (isoStr) => {
  if (!isoStr) return 'N/A';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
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
      <span className="text-rose-500 dark:text-rose-450 line-through bg-rose-50 dark:bg-rose-500/5 px-1.5 py-0.5 rounded truncate font-mono">
        {formatValue(oldVal)}
      </span>
      <span className="text-emerald-605 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-500/5 px-1.5 py-0.5 rounded truncate font-mono">
        {formatValue(newVal)}
      </span>
    </div>
  );
};

const AuditLogCard = ({ log }) => {
  const [expanded, setExpanded] = useState(false);
  const action = log.action || 'unknown.action';
  const [model, verb] = action.split('.');
  const hasChanges = log.changes && typeof log.changes === 'object' && Object.keys(log.changes).length > 0;

  // Visual status indicators depending on creation / updates / deletions
  let badgeColor = 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 border-blue-100 dark:border-blue-500/20';
  if (verb === 'created' || verb === 'activated') {
    badgeColor = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20';
  } else if (verb === 'deleted' || verb === 'suspended') {
    badgeColor = 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 border-rose-100 dark:border-rose-500/20';
  } else if (verb === 'updated') {
    badgeColor = 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 border-amber-100 dark:border-amber-500/20';
  }

  return (
    <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Side: Actor Profile and Event Identity */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center flex-shrink-0 border border-slate-200/50 dark:border-slate-800/40">
            <User size={18} className="text-slate-500" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-[800] text-slate-800 dark:text-slate-205 capitalize">
                {log.user?.name || 'Automated System'}
              </span>
              <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider ${badgeColor}`}>
                {action}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
              {log.user?.email || 'system_worker@propbridge.ae'} · UUID: <span className="font-mono text-amber-500 font-bold">{log.resource_id?.substring(0, 8) || 'N/A'}</span>
            </span>
          </div>
        </div>

        {/* Right Side: Network & Metadata Dials */}
        <div className="flex items-center gap-3 self-end md:self-center">
          <div className="flex flex-col text-right">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 font-mono">
              {log.ip_address}
            </span>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold flex items-center justify-end gap-1 mt-0.5 truncate max-w-[180px]">
              <Laptop size={10} /> {log.user_agent ? log.user_agent.substring(0, 24) + '...' : 'Unknown Terminal'}
            </span>
          </div>
          <div className="w-px h-6 bg-slate-100 dark:bg-slate-800 hidden md:block" />
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold">
            {formatDateTime(log.created_at)}
          </span>
        </div>
      </div>

      {/* Changes Panel Differential */}
      {hasChanges && (
        <div className="mt-4 pt-3 border-t border-dashed border-slate-100 dark:border-slate-800/80">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-[10px] font-black text-[#c9a84c] hover:text-[#b3933d] uppercase tracking-wider bg-transparent border-none cursor-pointer p-0"
          >
            <Eye size={12} />
            {expanded ? 'Hide Audit Differential' : `View Audit Differential (${Object.keys(log.changes).length} changes)`}
          </button>
          
          {expanded && (
            <div className="mt-3 p-3.5 bg-slate-50 dark:bg-[#121626] rounded-xl border border-black/5 dark:border-white/5 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-[1fr_2fr_2fr] gap-2 mb-2 pb-1.5 border-b border-slate-200 dark:border-slate-850 text-[9px] font-black text-slate-400 uppercase tracking-wider">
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

const OpsAuditLogs = ({ data, loading, onFilterChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('');
  const [page, setPage] = useState(1);

  // Payload extraction adapters
  const logList = data?.data || [];
  const meta = data?.meta || { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
  const filterList = data?.filters?.actions || [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange({ page: 1, search: searchTerm, action: selectedAction });
    setPage(1);
  };

  const handleActionChange = (action) => {
    setSelectedAction(action);
    onFilterChange({ page: 1, search: searchTerm, action });
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    onFilterChange({ page: newPage, search: searchTerm, action: selectedAction });
  };

  const handleExportCsv = () => {
    const queryParams = new URLSearchParams({
      action: selectedAction,
      search: searchTerm
    }).toString();
    
    // Auto-trigger native secure browser streaming download
    const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    window.location.href = `${BASE_URL}/ops/audit-logs/export?${queryParams}`;
  };

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Audited Records</span>
          <span className="text-2xl font-black text-slate-800 dark:text-white mt-2">{meta.total}</span>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Active Filters</span>
          <span className="text-2xl font-black text-[#c9a84c] mt-2">
            {selectedAction ? '1 Action' : 'None'}
          </span>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Engine Status</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-md font-extrabold text-emerald-500">Active</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Tenant Context</span>
          <span className="text-2xl font-black text-slate-800 dark:text-white mt-2 font-serif text-[17px]">PropBridge AE</span>
        </div>
      </div>

      {/* 2. Audit Filters Bar */}
      <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[16px] p-4 flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full relative">
          <input 
            type="text"
            placeholder="Search audit trail by actor, keyword, or resource UUID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#121626] border border-black/5 dark:border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#c9a84c] pr-10 font-medium"
          />
          <button type="submit" className="absolute right-3 top-3.5 text-slate-400 hover:text-[#c9a84c] bg-transparent border-none cursor-pointer">
            <Search size={14} />
          </button>
        </form>

        <div className="flex items-center gap-3 w-full md:w-auto self-stretch md:self-auto">
          <select 
            value={selectedAction}
            onChange={(e) => handleActionChange(e.target.value)}
            className="flex-1 md:flex-initial bg-slate-50 dark:bg-[#121626] border border-black/5 dark:border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-700 dark:text-slate-205 focus:outline-none font-bold select-custom cursor-pointer"
          >
            <option value="">All Events</option>
            {filterList.map((action) => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>

          <button 
            onClick={handleExportCsv}
            className="px-4 py-2.5 bg-[#c9a84c12] text-[#c9a84c] hover:bg-[#c9a84c20] transition-colors rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 border-none cursor-pointer"
          >
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {/* 3. Timeline Feed Logs */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <div>
            <h3 className="text-lg font-serif font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <History size={20} className="text-[#c9a84c]" /> System Audit Trail
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Auto-generated log trail of broker listing operations, profile modifications, and API triggers.</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 min-h-[250px] relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-[#1a1f33]/50 z-10 rounded-2xl">
              <div className="flex items-center gap-2 text-[#c9a84c]">
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-black uppercase tracking-widest">Querying Audit Database...</span>
              </div>
            </div>
          ) : null}

          {logList.length === 0 ? (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-[#1a1f33] p-8 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-[#c9a84c12] flex items-center justify-center text-[#c9a84c] mb-4 mx-auto">
                <History size={22} />
              </div>
              <h4 className="text-md font-extrabold text-slate-800 dark:text-slate-200 leading-tight">No audit trails found</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1.5 max-w-[320px] mx-auto leading-relaxed">
                Try modifying your free-text filter or select "All Events" to view historical compliance logs.
              </p>
            </div>
          ) : (
            logList.map((log) => (
              <AuditLogCard key={log.id} log={log} />
            ))
          )}
        </div>
      </div>

      {/* 4. Pagination Dashboard Controls */}
      {meta.last_page > 1 && (
        <div className="flex justify-between items-center px-1 mt-2">
          <span className="text-xs text-slate-400 font-semibold">
            Showing <span className="text-slate-700 dark:text-slate-350">{meta.from}</span> to <span className="text-slate-700 dark:text-slate-350">{meta.to}</span> of <span className="text-[#c9a84c] font-black">{meta.total}</span> audit logs
          </span>
          
          <div className="flex gap-2">
            <button 
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
              className="p-2 bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-600 dark:text-slate-400 transition cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="flex items-center px-3 text-xs font-black text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/5 rounded-xl border border-black/5 dark:border-white/5">
              Page {page} of {meta.last_page}
            </span>
            <button 
              disabled={page === meta.last_page}
              onClick={() => handlePageChange(page + 1)}
              className="p-2 bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-600 dark:text-slate-400 transition cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default OpsAuditLogs;
