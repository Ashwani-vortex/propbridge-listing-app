import React, { useState, useEffect } from 'react';
import { Info, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../../../../services';

const QualityContent = ({ listing }) => {
  const [pfData, setPfData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCompliance = async () => {
      const pfId = listing?.pf_id;
      const companySlug = listing?.company?.name || listing?.company?.slug;
      
      if (!pfId) {
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      setError(null);
      try {
        let url = `/pf-listing/${companySlug}/${pfId}`;
        const isLive = listing?.status.toLowerCase() === 'active' || listing?.status.toLowerCase() === 'live';
        if (!isLive) {
          url += '?draft=true';
        }
        
        const response = await api.get(url);
        setPfData(response);
      } catch (err) {
        console.error('Failed to fetch PF compliance:', err);
        // Extract the detailed error message from the backend if available
        const errorMsg = err.data?.error || err.response?.data?.error || 'Failed to load live compliance data. The listing may not be live on Property Finder.';
        setError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompliance();
  }, [listing?.pf_id, listing?.company]);

  // Handle case where qualityScore might be a JSON string from the backend, or named quality_score
  let rawQs = pfData?.qualityScore || pfData?.quality_score || listing?.qualityScore || listing?.quality_score;
  
  if (typeof rawQs === 'string') {
    try {
      rawQs = JSON.parse(rawQs);
    } catch (e) {
      console.error('Failed to parse quality score:', e);
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#1a1f35] border border-black/5 dark:border-white/10 rounded-[14px] p-[40px] flex flex-col items-center justify-center animate-in fade-in shadow-sm min-h-[300px]">
        <Loader2 className="w-8 h-8 text-[#ccab59] animate-spin mb-4" />
        <div className="text-slate-500 dark:text-slate-400 font-medium">Fetching live quality score from Property Finder...</div>
      </div>
    );
  }

  // If there's an error and we couldn't find any fallback data, show an empty state instead of 0/100
  if (error && (!rawQs || Object.keys(rawQs).length === 0)) {
    return (
      <div className="bg-white dark:bg-[#1a1f35] border border-black/5 dark:border-white/10 rounded-[14px] p-[40px] flex flex-col items-center justify-center animate-in fade-in shadow-sm min-h-[300px]">
        <AlertCircle className="w-10 h-10 text-rose-500 mb-4 opacity-80" />
        <div className="text-slate-700 dark:text-slate-300 font-bold text-[16px] text-center mb-2">
          Quality Score Not Available
        </div>
        <div className="text-slate-500 dark:text-slate-400 text-[14px] text-center max-w-[450px]">
          {error}
        </div>
      </div>
    );
  }

  // Ensure we have a valid object to work with
  const qualityScore = (rawQs && typeof rawQs === 'object' && Object.keys(rawQs).length > 0)
    ? rawQs 
    : { value: 0, color: 'red', details: {} };

  const score = qualityScore.value || 0;
  const isCompliant = qualityScore.color === 'green' || score === 100;
  
  const getStrokeColor = (color) => {
    if (color === 'green') return '#10b981';
    if (color === 'red') return '#ef4444';
    return '#f59e0b'; // default warning/orange
  };
  const strokeColor = getStrokeColor(qualityScore.color);

  const detailsArray = Object.entries(qualityScore.details || {}).map(([key, value]) => ({ key, ...value }));
  const issues = detailsArray.filter(d => d.color === 'red');
  const successes = detailsArray.filter(d => d.color === 'green');

  return (
    <div className="bg-white dark:bg-[#1a1f35] border border-black/5 dark:border-white/10 rounded-[14px] p-[22px] animate-in fade-in slide-in-from-bottom-2 duration-500 transition-colors shadow-sm">
      {/* For debugging if no data is found and score is 0 */}
      {(!rawQs || (typeof rawQs === 'object' && Object.keys(rawQs).length === 0)) && (
        <div className="hidden">
          Debug info: qualityScore not found in listing or PF data. 
          Keys available: {Object.keys(pfData || listing || {}).join(', ')}
        </div>
      )}

      {error && (
        <div className="mb-[20px] p-[12px] rounded-[10px] flex items-center gap-[10px] bg-red-500/[0.03] dark:bg-red-500/[0.05] border border-red-500/10">
          <AlertCircle size={16} className="text-red-500 shrink-0" />
          <span className="text-[14px] font-semibold text-slate-700 dark:text-[#f0f0f0]">{error}</span>
        </div>
      )}
      
      <div className="flex items-center gap-[20px] mb-[20px]">
        {/* Progress Circle Wrapper */}
        <div className="relative w-[80px] h-[80px] shrink-0">
          <svg width="80" height="80" viewBox="0 0 36 36" className="transform -rotate-90 overflow-visible">
            {/* Background Path */}
            <circle 
              cx="18" 
              cy="18" 
              r="15.9" 
              fill="none" 
              className="stroke-slate-100 dark:stroke-white/10"
              strokeWidth="2.5"
            />
            {/* Progress Path */}
            <circle 
              cx="18" 
              cy="18" 
              r="15.9" 
              fill="none" 
              stroke={strokeColor}
              strokeWidth="2.5" 
              strokeDasharray={`${score} 100`}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-['Playfair_Display',_serif] text-[20px] font-extrabold" style={{ color: strokeColor }}>
            {score}
          </div>
        </div>

        {/* Header Info */}
        <div>
          <div className="text-[18px] font-extrabold text-slate-900 dark:text-[#f0f0f0] font-['Playfair_Display',_serif]">
            Quality Score: {score}/100
          </div>
          {/* <div className={`text-[14px] font-bold mt-0.5 ${isCompliant ? "text-[#10b981]" : "text-rose-500"}`}>
            {isCompliant ? "Listing is publishable" : "Action Required"}
          </div> */}
        </div>
      </div>

      {/* Issues / Success Section */}
      <div className="space-y-1.5">
        {issues.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[12px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Action Required</div>
            {issues.map((issue, idx) => (
              <div key={idx} className="p-[12px] rounded-[10px] flex items-center justify-between gap-[10px] bg-red-500/[0.03] dark:bg-red-500/[0.05] border border-red-500/10 group hover:bg-red-500/5 transition-colors">
                <div className="flex items-center gap-[10px]">
                  <AlertCircle size={16} className="text-red-500 shrink-0" />
                  <span className="text-[14px] font-semibold text-slate-700 dark:text-[#f0f0f0]">
                    {issue.help || issue.key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                </div>
                <div className="flex items-center gap-[8px]">
                  {issue.tag && <span className="text-[12px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded-[6px]">{issue.tag}</span>}
                  {(issue.value !== undefined || issue.weight !== undefined) && (
                    <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500 text-right">
                      {issue.value || 0}{issue.weight ? `/${issue.weight}` : ''}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {successes.length > 0 && (
          <div className={issues.length > 0 ? "mt-4 pt-4 border-t border-black/5 dark:border-white/5 space-y-1.5" : "space-y-1.5"}>
            <div className="text-[12px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Passed Checks</div>
            {successes.map((success, idx) => (
              <div key={idx} className="p-[10px] rounded-[10px] flex items-center justify-between gap-[10px] bg-emerald-500/[0.02] dark:bg-emerald-500/[0.02] border border-emerald-500/5 hover:bg-emerald-500/[0.04] transition-colors">
                <div className="flex items-center gap-[10px]">
                  <CheckCircle2 size={14} className="text-[#10b981] shrink-0 opacity-70" />
                  <span className="text-[13px] font-semibold text-slate-600 dark:text-slate-400">
                    {success.help || success.key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                </div>
                <div className="flex items-center gap-[8px]">
                  {success.tag && <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-[6px]">{success.tag}</span>}
                  {(success.value !== undefined || success.weight !== undefined) && (
                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 text-right">
                      {success.value || 0}{success.weight ? `/${success.weight}` : ''}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {issues.length === 0 && successes.length === 0 && (
          <div className="p-[12px] rounded-[10px] flex items-center gap-[10px] bg-emerald-500/[0.03] dark:bg-emerald-500/[0.05] border border-emerald-500/10">
            <CheckCircle2 size={16} className="text-[#10b981] shrink-0" />
            <span className="text-[14px] font-semibold text-slate-700 dark:text-[#f0f0f0]">{score === 100 ? "Perfect Quality Score. Listing is ready to be published." : "No quality details found."}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default QualityContent;
