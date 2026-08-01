import React, { useState } from 'react';
import OwnerDashboard from '../../components/features/dashboard/OwnerDashboard';
import RevenueTrend from '../../components/features/dashboard/RevenueTrend';
import PortalDistribution from '../../components/features/dashboard/PortalDistribution';
import PortalStatusCards from '../../components/features/dashboard/PortalStatusCards';
import TopListings from '../../components/features/dashboard/TopListings';
import AgentPerformance from '../../components/features/dashboard/AgentPerformance';
import RecentActivity from '../../components/features/dashboard/RecentActivity';
import ComplianceOverview from '../../components/features/dashboard/ComplianceOverview';
import DataSources from '../../components/features/dashboard/DataSources';
import { useDashboardQuery } from '../../hooks/queries/useDashboardQueries';

const DashboardPage = () => {
  const [period, setPeriod] = useState('30d');
  const { data: response, isLoading: loading, error } = useDashboardQuery(period);
  const dashboardData = response?.data || response;

  // Derive status so we can show informative messages
  const httpStatus = error?.status;
  const errorMessage = error?.message || 'Error loading dashboard';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fdfcf9] dark:bg-[#0a0d14]">
        <div className="text-[#c9a84c] text-lg font-semibold">Loading Dashboard Data...</div>
      </div>
    );
  }

  // Hard failure — non-404 errors (e.g. 500, network failure) block the whole page
  if (error && httpStatus !== 404) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#fdfcf9] dark:bg-[#0a0d14]">
        <div className="text-center space-y-2">
          <div className="text-red-500 text-lg font-semibold">
            {httpStatus ? `[${httpStatus}] ` : ''}{errorMessage}
          </div>
          <p className="text-slate-400 text-sm">Check the browser console for details.</p>
        </div>
      </div>
    );
  }

  // Soft 404 — backend route not yet live; render skeleton so UI is visible
  if (error && httpStatus === 404) {
    console.warn(
      '[DashboardPage] GET /api/v1/dashboard returned 404.',
      'The backend route is not yet registered.',
      'Rendering with empty data in the meantime.'
    );
  }

  return (
    <main className="flex-1">
      <div className="vw-container">
        <div className="max-w-[1400px] mx-auto">
          <OwnerDashboard stats={dashboardData?.ownerStats} />
          
          <div className="grid grid-cols-1 lg:grid-cols-[5fr_3fr] gap-[14px] mb-[18px]">
            <RevenueTrend data={dashboardData?.revenueTrend} />
            <PortalDistribution data={dashboardData?.portalDistribution} />
          </div>

          <div className="mb-[18px]">
            <PortalStatusCards data={dashboardData?.portalStatus} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px] mb-[18px]">
            <TopListings data={dashboardData?.topListings} />
            <AgentPerformance data={dashboardData?.agentPerformance} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">
            <RecentActivity data={dashboardData?.recentActivity} />
            <ComplianceOverview data={dashboardData?.complianceOverview} />
          </div>

          <DataSources data={dashboardData?.dataSources} />
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;

