import React, { useState } from 'react';
import OperationsCommandCenter from '../../components/features/ops/OperationsCommandCenter';
import OpsTabs from '../../components/features/ops/OpsTabs';
import ComplianceSummary from '../../components/features/ops/ComplianceSummary';
import ComplianceAuditTable from '../../components/features/ops/ComplianceAuditTable';
import PortalHealthCards from '../../components/features/ops/PortalHealthCards';
import AgentPerformanceTable from '../../components/features/ops/AgentPerformanceTable';
import AutomationRules from '../../components/features/ops/AutomationRules';
import OpsAlerts from '../../components/features/ops/OpsAlerts';
import { 
  useOpsComplianceQuery, 
  useOpsPortalHealthQuery, 
  useOpsAgentPerformanceQuery, 
  useOpsAutomationRulesQuery, 
  useOpsAlertsQuery 
} from '../../hooks/queries/useOpsQueries';

const OpsPage = () => {
  const [activeTab, setActiveTab] = useState('compliance');

  // Lazy loading queries based on active tab
  const { data: complianceRes } = useOpsComplianceQuery(activeTab === 'compliance');
  const { data: portalHealthRes } = useOpsPortalHealthQuery(activeTab === 'portal');
  const { data: agentPerfRes } = useOpsAgentPerformanceQuery(activeTab === 'performance');
  const { data: automationRes } = useOpsAutomationRulesQuery(activeTab === 'automation');
  const { data: alertsRes } = useOpsAlertsQuery(true); // Always fetch alerts for badge counts

  const portalHealthData = portalHealthRes?.data || portalHealthRes;
  const agentPerfData = agentPerfRes;
  const automationData = automationRes?.data || automationRes;
  const alertsData = alertsRes?.data || alertsRes;

  // Map backend compliance payload dynamically to expected component structures
  const mappedSummary = React.useMemo(() => {
    const s = complianceRes?.summary || {};
    const total = s.total ?? 0;
    const passed = s.passed ?? 0;
    const failed = s.failed ?? 0;
    
    // Fallback/calculated compliance rate
    const complianceRate = s.compliance_rate !== undefined ? s.compliance_rate : (total > 0 ? Math.round((passed / total) * 100) : 100);
    
    return {
      totalListings: total,
      compliancePass: passed,
      complianceFail: failed,
      avgScore: complianceRate
    };
  }, [complianceRes]);

  const mappedAuditTable = React.useMemo(() => {
    const arr = complianceRes?.data || [];
    return arr.map(item => {
      const errorsCount = item.issues?.length || 0;
      const isFailed = item.status === 'compliance_failed' || item.compliance_status === 'failed';
      
      let score = 100;
      let displayStatus = 'pass';
      if (isFailed) {
        score = Math.max(100 - errorsCount * 25, 20);
        displayStatus = 'failed';
      } else if (item.compliance_status === 'pending') {
        score = 60;
        displayStatus = 'warning';
      }
      
      return {
        ref: item.reference || (item.id ? `L-${item.id.substring(0, 8).toUpperCase()}` : 'N/A'),
        title: item.title || 'Untitled Listing',
        score,
        errors: errorsCount,
        warnings: 0,
        status: displayStatus,
        issues: item.issues || []
      };
    });
  }, [complianceRes]);

  const isFetching = 
    (activeTab === 'compliance' && complianceRes === undefined) ||
    (activeTab === 'portal' && portalHealthRes === undefined) ||
    (activeTab === 'performance' && agentPerfRes === undefined) ||
    (activeTab === 'automation' && automationRes === undefined);

  return (
    <main className="flex-1 min-h-screen transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto w-full">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Header Section */}
          <OperationsCommandCenter data={mappedSummary} />
          
          {/* Navigation Tabs */}
          <OpsTabs activeTab={activeTab} onTabChange={setActiveTab} alerts={alertsData} />
          
          {/* Dynamic Content Area */}
          <div className="page-transition min-h-[400px] relative">
            {isFetching && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-[#1a1f33]/50 z-10 rounded-[14px]">
                <div className="flex items-center gap-3 text-[#c9a84c]">
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-semibold tracking-wide uppercase">Loading metrics...</span>
                </div>
              </div>
            )}

            {activeTab === 'compliance' && (
              <>
                <ComplianceSummary data={mappedSummary} />
                <ComplianceAuditTable data={mappedAuditTable} />
              </>
            )}
            
            {activeTab === 'portal' && <PortalHealthCards data={portalHealthData} />}
            {activeTab === 'performance' && <AgentPerformanceTable data={agentPerfData} />}
            {activeTab === 'automation' && <AutomationRules data={automationData} />}
            {activeTab === 'alerts' && <OpsAlerts data={alertsData} />}
          </div>
        </div>
      </div>
    </main>
  );
};

export default OpsPage;
