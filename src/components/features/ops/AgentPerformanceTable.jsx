import React from 'react';
import { User, MoreVertical, TrendingUp, Trophy, Shield, Percent, Eye, Mail, Star } from 'lucide-react';

const formatDateTime = (isoStr) => {
  if (!isoStr) return 'Never';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return isoStr;
  }
};

const AgentPerformanceTable = ({ data }) => {
  // Ultra-robust adapter to prevent crashes under any API structure
  let agentList = [];
  let summary = {
    total_agents: 0,
    active_agents: 0,
    top_performer: 'N/A',
    total_listings: 0,
    total_active_listings: 0,
    average_listings_per_agent: 0,
    average_compliance_rate: 100
  };

  if (Array.isArray(data)) {
    agentList = data;
  } else if (data && typeof data === 'object') {
    agentList = data.data || [];
    summary = { ...summary, ...data.summary };
  }

  return (
    <div className="flex flex-col gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Active Agents</span>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black text-slate-800 dark:text-white">{summary.active_agents}</span>
            <span className="text-[11px] text-slate-400 font-semibold">/ {summary.total_agents} total</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Top Performer</span>
          <div className="flex items-center gap-2 mt-2">
            <Trophy size={16} className="text-[#c9a84c] flex-shrink-0 animate-bounce" />
            <span className="text-md font-extrabold text-[#c9a84c] truncate capitalize">{summary.top_performer}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Avg Compliance</span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-2xl font-black text-emerald-500">{summary.average_compliance_rate}%</span>
            <Shield size={12} className="text-emerald-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1a1f33] border border-black/5 dark:border-white/5 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[10px] text-slate-400 font-black tracking-wider uppercase">Total Active Listings</span>
          <span className="text-2xl font-black text-slate-800 dark:text-white mt-2">{summary.total_active_listings}</span>
        </div>
      </div>

      {/* 2. Main Performance Leaderboard */}
      <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[16px] overflow-hidden shadow-sm">
        {/* Table Header Section */}
        <div className="p-[18px_20px] border-b border-slate-200/60 dark:border-white/5 flex justify-between items-center bg-white dark:bg-[#1a1f33]">
          <div className="flex flex-col">
            <h3 className="text-[16px] font-[800] text-slate-800 dark:text-slate-100 font-serif leading-tight">
              Agent Performance Leaderboard
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">Monthly productivity, conversion ratios, and regulatory compliance logs</p>
          </div>
          {/* <button className="flex items-center gap-1.5 px-4 py-1.5 bg-[#c9a84c12] text-[#c9a84c] text-[11px] font-black rounded-lg hover:bg-[#c9a84c20] transition-all uppercase tracking-wider cursor-pointer">
            <TrendingUp className="w-3.5 h-3.5" /> Full Report
          </button> */}
        </div>

        <div className="overflow-x-auto min-h-[100px]">
          {agentList.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-slate-500 dark:text-slate-400 font-semibold italic">
              No agent performance data found.
            </div>
          ) : (
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#fcfaf5] dark:bg-[#1e2440] border-b border-slate-100 dark:border-slate-800/80 transition-colors">
                  <th className="p-[12px_16px] text-left text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Rank</th>
                  <th className="p-[12px_16px] text-left text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Agent Details</th>
                  <th className="p-[12px_16px] text-center text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Total Listings</th>
                  <th className="p-[12px_16px] text-center text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Leads</th>
                  <th className="p-[12px_16px] text-center text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Views</th>
                  <th className="p-[12px_16px] text-center text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Conversion</th>
                  <th className="p-[12px_16px] text-center text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Compliance</th>
                  <th className="p-[12px_16px] text-left text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Status</th>
                  {/* <th className="p-[12px_16px] text-right text-[10px] font-black text-slate-400 dark:text-[#8892a4] uppercase tracking-wider">Action</th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {agentList.map((agent, index) => {
                  const metrics = agent.metrics || {};
                  const totalListings = metrics.total_listings !== undefined ? metrics.total_listings : (agent.listingsCount || 0);
                  const leads = metrics.leads !== undefined ? metrics.leads : (agent.totalLeads || 0);
                  const views = metrics.views !== undefined ? metrics.views : 0;
                  const convRate = metrics.conversion_rate !== undefined ? metrics.conversion_rate : (agent.conversionRate || 0);
                  const compliance = metrics.compliance_rate !== undefined ? metrics.compliance_rate : 100;
                  const isActive = agent.status?.toLowerCase() === 'active';
                  
                  return (
                    <tr key={agent.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group cursor-pointer">
                      <td className="p-[14px_16px] font-extrabold font-serif text-[#c9a84c] text-[15px]">
                        #{index + 1}
                      </td>
                      <td className="p-[14px_16px]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center border border-slate-200/50 dark:border-slate-800/40">
                            <User size={18} className="text-slate-400" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[13px] font-[800] text-slate-800 dark:text-slate-200 leading-none capitalize">
                              {agent.name}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 transition-colors font-medium">
                              {agent.email} · BRN: {agent.brn || 'No BRN'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-[14px_16px] text-center font-bold font-mono text-slate-700 dark:text-slate-300">
                        {totalListings}
                      </td>
                      <td className="p-[14px_16px] text-center font-bold font-mono text-[#c9a84c]">
                        {leads}
                      </td>
                      <td className="p-[14px_16px] text-center font-bold font-mono text-slate-400 dark:text-slate-500">
                        <div className="flex items-center justify-center gap-1">
                          <Eye size={12} className="opacity-70" />
                          <span>{views.toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="p-[14px_16px] text-center">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-500 text-[10px] font-black uppercase tracking-wider">
                          {convRate}%
                        </span>
                      </td>
                      <td className="p-[14px_16px] text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          compliance >= 90 
                            ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10' 
                            : compliance >= 70 
                              ? 'bg-amber-50 text-amber-500 dark:bg-amber-500/10' 
                              : 'bg-rose-50 text-rose-500 dark:bg-rose-500/10'
                        }`}>
                          {compliance}%
                        </span>
                      </td>
                      <td className="p-[14px_16px]">
                        <div className="flex items-center gap-2">
                          {isActive ? (
                            <>
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Active</span>
                            </>
                          ) : (
                            <>
                              <span className="relative flex h-2 w-2">
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-400 dark:bg-slate-600"></span>
                              </span>
                              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Inactive</span>
                            </>
                          )}
                        </div>
                      </td>
                      {/* <td className="p-[14px_16px] text-right">
                        <button className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors text-slate-400 cursor-pointer">
                          <MoreVertical size={16} />
                        </button>
                      </td> */}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};

export default AgentPerformanceTable;
