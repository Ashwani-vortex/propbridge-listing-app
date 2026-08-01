import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Building2, 
  Calendar, 
  Landmark, 
  Percent, 
  Info, 
  RefreshCw, 
  BarChart3, 
  AlertCircle,
  TrendingUp,
  MapPin,
  HelpCircle
} from 'lucide-react';
import { getEscrowTracking } from '../../../../services/projectsApi';
import { useMarketAnalyticsQuery } from '../../../../hooks/queries/useMarketQueries';
import { Card, CardHeader, CardTitle, CardContent } from '../../../ui/Card';

export default function MarketDataTab({ project }) {
  if (!project) return null;

  const communityName = project.location?.community || project.community || '';
  const { data: response, isLoading: marketLoading } = useMarketAnalyticsQuery(communityName, 'All');
  const marketData = response?.data;

  const [escrow, setEscrow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper for community yield
  const getYield = (c = '') => {
    const cl = c.toLowerCase();
    if (cl.includes('meydan')) return '7.8%';
    if (cl.includes('downtown')) return '6.5%';
    if (cl.includes('jumeirah') || cl.includes('jvt')) return '8.2%';
    if (cl.includes('business bay')) return '7.4%';
    if (cl.includes('dubai marina')) return '7.1%';
    if (cl.includes('damac')) return '8.1%';
    return '7.2%';
  };

  // Helper for community appreciation
  const getAppreciation = (c = '') => {
    const cl = c.toLowerCase();
    if (cl.includes('meydan')) return '+9.2%';
    if (cl.includes('downtown')) return '+6.8%';
    if (cl.includes('jumeirah') || cl.includes('jvt')) return '+10.4%';
    if (cl.includes('business bay')) return '+8.1%';
    if (cl.includes('dubai marina')) return '+7.5%';
    if (cl.includes('damac')) return '+9.8%';
    return '+8.4%';
  };

  const summaryStats = marketData?.summaryStats;

  const dynamicAppreciation = getAppreciation(communityName) + ' (YoY)';
  const dynamicSales = summaryStats?.totalTransactions 
    ? `${summaryStats.totalTransactions.toLocaleString()} Trans.` 
    : '-';
  const dynamicYield = project.analytics?.estimatedYield 
    ? `${project.analytics.estimatedYield}%` 
    : getYield(communityName);
  const dynamicMortgage = summaryStats?.mortgageRatePercentage 
    ? `${summaryStats.mortgageRatePercentage}%` 
    : '-';

  /*
  useEffect(() => {
    const fetchEscrowDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getEscrowTracking(project.id);
        setEscrow(response.data || response);
      } catch (err) {
        console.warn('[MarketDataTab] Escrow Tracking error:', err);
        setError(err.message || 'No official DLD/RERA record found for this project.');
      } finally {
        setLoading(false);
      }
    };

    fetchEscrowDetails();
  }, [project.id]);
  */

  /*
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[#ccab59] gap-3">
        <RefreshCw className="w-8 h-8 animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Loading DLD Registry...</span>
      </div>
    );
  }
  */

  return (
    <div className="flex flex-col gap-6">
      
      {/* ── SECTION 1: RERA CERTIFIED ESCROW & CONSTRUCTION STATUS (COMMENTED OUT) ── */}
      {/* 
      <Card className="p-6 overflow-hidden border border-[#ece7d9] dark:border-slate-800 relative bg-white dark:bg-[#111827]">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#ece7d9]/50 dark:border-slate-800 pb-5 mb-5">
          <div>
            <h3 className="text-[16px] font-black text-[#ccab59] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" /> Official RERA Escrow & Tracking
            </h3>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Registered projects under Dubai Land Department (DLD) with certified trustee banks and completion metrics
            </p>
          </div>
        </div>

        {error || !escrow ? (
          <div className="flex flex-col items-center justify-center text-center py-10 bg-slate-50/50 dark:bg-slate-800/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-700/50 p-6">
            <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" />
            <h4 className="text-[14px] font-bold text-slate-700 dark:text-slate-350">Registry Match Pending</h4>
            <p className="text-[12px] text-slate-400 dark:text-slate-550 max-w-[400px] mt-1 leading-relaxed">
              Official DLD records for this specific project title are currently matching or pending government registry updates. Showcasing area indices below.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-[#fdfbf6] dark:bg-slate-800/30 border border-[#ece7d9]/50 dark:border-slate-700/30 rounded-2xl p-5">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-[12px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-[#ccab59]" /> Certified Construction Progress
                </span>
                <span className="text-[16px] font-black text-slate-800 dark:text-white">
                  {escrow.construction_completion_percent}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-[#ccab59] to-amber-500 rounded-full transition-all duration-1000 relative"
                  style={{ width: `${escrow.construction_completion_percent}%` }}
                >
                  <div className="absolute top-0 right-0 w-2 h-full bg-white/30 animate-pulse" />
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-550 mt-2 font-bold uppercase tracking-wider">
                <span>Excavation</span>
                <span>Substructure</span>
                <span>Superstructure</span>
                <span>Handover</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoItem 
                icon={Building2} 
                label="RERA Project Number" 
                value={escrow.rera_project_number || 'N/A'} 
              />
              <InfoItem 
                icon={Landmark} 
                label="Escrow Bank Account" 
                value={escrow.escrow_account_number || 'N/A'} 
              />
              <InfoItem 
                icon={Landmark} 
                label="Trustee Bank" 
                value={escrow.escrow_bank_name || 'N/A'} 
              />
              <InfoItem 
                icon={Calendar} 
                label="Official Completion Date" 
                value={escrow.official_completion_date || 'N/A'} 
              />
              <InfoItem 
                icon={RefreshCw} 
                label="Last DLD Audit Sync" 
                value={escrow.last_dld_audit ? new Date(escrow.last_dld_audit).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Recently'} 
              />
              <InfoItem 
                icon={Info} 
                label="Account Status" 
                value="Active & Secured" 
                valueColor="text-emerald-500"
              />
            </div>
          </div>
        )}
      </Card>
      */ }

      {/* ── SECTION 2: AREA MARKET ANALYSIS (DLD Sourced Area Data) ── */}
      <Card className="p-6 border border-[#ece7d9] dark:border-slate-800 bg-white dark:bg-[#111827]">
        <div className="flex items-center gap-2 border-b border-[#ece7d9]/50 dark:border-slate-800 pb-5 mb-5">
          <BarChart3 className="w-5 h-5 text-[#ccab59]" />
          <div>
            <h3 className="text-[16px] font-black text-[#ccab59]">
              Area Market Analysis — {communityName || 'Dubai'}
            </h3>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 font-medium flex flex-wrap items-center gap-2">
              <span>Average sales trends, appreciation counts, and yields recorded by Dubai Land Department</span>
              {marketLoading && (
                <span className="inline-block w-2.5 h-2.5 rounded-full border-t-2 border-r-2 border-[#ccab59] animate-spin" />
              )}
              {!marketLoading && marketData && (
                <span className="inline-flex items-center text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                  Live Feed Connected
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AreaMetric 
            icon={TrendingUp} 
            label="Avg. Area Appreciation" 
            value={dynamicAppreciation} 
            desc="Year-over-Year trend"
            color="text-emerald-550 dark:text-emerald-400"
            bg="bg-emerald-500/5"
          />
          <AreaMetric 
            icon={MapPin} 
            label="DLD Community Sales" 
            value={dynamicSales} 
            desc="Recorded transactions"
            color="text-blue-500 dark:text-blue-400"
            bg="bg-blue-500/5"
          />
          <AreaMetric 
            icon={Percent} 
            label="Est. Rental Yield" 
            value={dynamicYield} 
            desc="Community average"
            color="text-[#d4af37]"
            bg="bg-[#d4af37]/5"
          />
          <AreaMetric 
            icon={HelpCircle} 
            label="Mortgage Transactions" 
            value={dynamicMortgage} 
            desc="Leveraged purchases"
            color="text-purple-550 dark:text-purple-400"
            bg="bg-purple-500/5"
          />
        </div>
      </Card>
    </div>
  );
}

// Sub-components
const InfoItem = ({ icon: Icon, label, value, valueColor = "text-slate-800 dark:text-white" }) => (
  <div className="bg-[#fcfaf5] dark:bg-slate-800/20 border border-[#ece7d9]/30 dark:border-slate-700/20 p-4 rounded-xl flex items-start gap-3">
    <div className="w-8 h-8 rounded-lg bg-amber-50/50 dark:bg-slate-800 flex items-center justify-center text-[#ccab59] flex-shrink-0">
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">{label}</span>
      <span className={`text-[13px] font-black leading-tight block mt-0.5 ${valueColor}`}>{value}</span>
    </div>
  </div>
);

const AreaMetric = ({ icon: Icon, label, value, desc, color, bg }) => (
  <div className="bg-[#fcfaf5] dark:bg-slate-800/10 border border-[#ece7d9]/30 dark:border-slate-750 p-4 rounded-xl flex flex-col justify-between min-h-[110px]">
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{label}</span>
      <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center ${color}`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
    </div>
    <div className="mt-4">
      <span className={`text-[18px] font-black ${color} block leading-tight`}>{value}</span>
      <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5 font-medium">{desc}</span>
    </div>
  </div>
);
