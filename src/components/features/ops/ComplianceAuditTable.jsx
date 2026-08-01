import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

const ComplianceAuditTable = ({ data }) => {
  const listings = data || [];
  const [expandedRow, setExpandedRow] = useState(null);

  const toggleRow = (ref) => {
    setExpandedRow(expandedRow === ref ? null : ref);
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 70) return '#f59e0b';
    return '#ef4444';
  };

  // Helper to extract human-friendly error descriptions from serialized raw JSON responses
  const formatIssueMessage = (issue) => {
    if (!issue) return '';
    try {
      if (issue.includes('SCHEMA_VALIDATION')) {
        const match = issue.match(/SCHEMA_VALIDATION\}:\s*([\s\S]+)$/);
        const jsonStr = match ? match[1] : null;
        if (jsonStr) {
          const parsed = JSON.parse(jsonStr.trim());
          if (parsed.errors) {
            return parsed.errors.map(err => `${err.pointer}: ${err.detail}`).join(' | ');
          }
        }
      }
      if (issue.includes('BUSINESS_VALIDATION')) {
        const match = issue.match(/"detail":"([^"]+)"/);
        if (match && match[1]) {
          return match[1].replaceAll('\\', '');
        }
      }
    } catch (e) {
      // Fallback
    }

    const detailMatches = [...issue.matchAll(/"detail":"([^"]+)"/g)];
    if (detailMatches.length > 0) {
      const details = detailMatches
        .map(m => m[1].replaceAll('\\', ''))
        .filter(d => d && d.toLowerCase() !== 'unprocessable entity' && d.toLowerCase() !== 'bad request');
      if (details.length > 0) {
        return [...new Set(details)].join(' | ');
      }
    }

    return issue.replace(/\n+$/, '').trim();
  };

  return (
    <div className="bg-white dark:bg-[#1a1f33] border border-slate-200/60 dark:border-white/5 rounded-[14px] overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
      {/* Table Header Section */}
      <div className="p-[16px_20px] border-b border-slate-200/60 dark:border-white/5 flex justify-between items-center bg-white dark:bg-[#1a1f33]">
        <h3 className="text-[16px] font-[700] text-[#1a1a2e] dark:text-[#f0f0f0] transition-colors">
          Listing Compliance Audit
        </h3>
        <span className="text-[11px] text-slate-400 dark:text-[#8892a4] font-mono font-bold uppercase tracking-tight">
          {listings.length} listings audited
        </span>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto min-h-[100px]">
        {listings.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-slate-500 dark:text-slate-400 font-medium">
            No compliance audit records found.
          </div>
        ) : (
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#f3f0e8] dark:bg-[#1e2440] transition-colors">
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30]">Ref</th>
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30]">Listing</th>
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30]">Score</th>
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30]">Errors</th>
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30]">Warnings</th>
                <th className="p-[12px_14px] text-left text-[10px] font-[700] text-slate-400 dark:text-[#8892a4] uppercase tracking-[0.5px] border-b-2 border-[#c9a84c30] w-[110px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {listings.map((row) => {
                const isExpanded = expandedRow === row.ref;
                const hasIssues = row.issues && row.issues.length > 0;
                
                return (
                  <React.Fragment key={row.ref}>
                    <tr 
                      onClick={() => hasIssues && toggleRow(row.ref)}
                      className={`hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group cursor-pointer ${
                        isExpanded ? 'bg-slate-50/70 dark:bg-white/[0.02]' : ''
                      }`}
                    >
                      <td className="p-[12px_14px] font-[700] text-[#c9a84c] whitespace-nowrap">{row.ref}</td>
                      <td className="p-[12px_14px] font-[600] text-[#1a1a2e] dark:text-[#f0f0f0] transition-colors">{row.title}</td>
                      <td className="p-[12px_14px]">
                        <div className="flex items-center gap-2">
                          <div className="w-[60px] h-[6px] rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-1000 ease-out"
                              style={{ 
                                width: `${row.score}%`, 
                                backgroundColor: getScoreColor(row.score) 
                              }}
                            />
                          </div>
                          <span className="text-[11px] font-[700]" style={{ color: getScoreColor(row.score) }}>
                            {row.score}
                          </span>
                        </div>
                      </td>
                      <td className="p-[12px_14px] font-[700] text-[#ef4444] font-mono">{row.errors}</td>
                      <td className="p-[12px_14px] font-[700] text-[#f59e0b] font-mono">{row.warnings}</td>
                      <td className="p-[12px_14px] flex items-center justify-between gap-1">
                        <div className="flex items-center">
                          {row.status === 'pass' ? (
                            <CheckCircle className="w-4 h-4 text-[#10b981]" />
                          ) : row.status === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-[#f59e0b]" />
                          ) : (
                            <XCircle className="w-4 h-4 text-[#ef4444]" />
                          )}
                        </div>
                        {hasIssues && (
                          <div className="text-slate-400 group-hover:text-[#c9a84c] transition-colors">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        )}
                      </td>
                    </tr>
                    
                    {/* Expanded details container containing the parsed issue cards */}
                    {isExpanded && hasIssues && (
                      <tr className="bg-red-50/20 dark:bg-red-950/[0.02]">
                        <td colSpan={6} className="p-[14px_20px] border-b border-slate-100 dark:border-white/5">
                          <div className="rounded-xl border border-red-200/50 dark:border-red-950/20 bg-red-50/40 dark:bg-red-950/[0.04] p-4 text-xs">
                            <div className="flex items-center gap-1.5 font-black text-red-600 dark:text-red-400 mb-3 uppercase tracking-wider text-[10px]">
                              <AlertTriangle className="w-4 h-4" />
                              Compliance & API Issues Detected ({row.issues.length})
                            </div>
                            <ul className="list-disc pl-4 space-y-3 text-slate-700 dark:text-slate-300 font-medium">
                              {row.issues.map((issue, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  <div className="mb-1 font-bold text-slate-800 dark:text-slate-200">
                                    Resolved Issue Detail:
                                  </div>
                                  <div className="text-red-700 dark:text-red-400 bg-white dark:bg-slate-900 border border-red-100 dark:border-red-950/30 px-3 py-1.5 rounded-lg font-mono text-[10px] mb-2 shadow-sm leading-normal max-w-full">
                                    {formatIssueMessage(issue)}
                                  </div>
                                  <details className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 cursor-pointer select-none">
                                    <summary className="hover:underline font-bold">Show technical stack trace</summary>
                                    <pre className="mt-1.5 p-2 bg-slate-50 dark:bg-slate-900 rounded border border-slate-100 dark:border-white/5 font-mono overflow-x-auto whitespace-pre-wrap leading-normal select-text max-h-[150px]">
                                      {issue}
                                    </pre>
                                  </details>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ComplianceAuditTable;
