import { useQuery } from '@tanstack/react-query';
import { opsService } from '../../services/opsService';

export const useOpsComplianceQuery = (enabled = false) => {
  return useQuery({
    queryKey: ['opsCompliance'],
    queryFn: () => opsService.getCompliance(),
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useOpsPortalHealthQuery = (enabled = false) => {
  return useQuery({
    queryKey: ['opsPortalHealth'],
    queryFn: () => opsService.getPortalHealth(),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOpsAgentPerformanceQuery = (enabled = false) => {
  return useQuery({
    queryKey: ['opsAgentPerformance'],
    queryFn: () => opsService.getAgentPerformance(),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOpsAutomationRulesQuery = (enabled = false) => {
  return useQuery({
    queryKey: ['opsAutomationRules'],
    queryFn: () => opsService.getAutomationRules(),
    enabled,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOpsAlertsQuery = (enabled = true) => {
  return useQuery({
    queryKey: ['opsAlerts'],
    queryFn: () => opsService.getAlerts(),
    enabled,
    staleTime: 1000 * 60 * 1, // 1 minute for alerts
  });
};

export const useOpsAuditLogsQuery = (params = {}, enabled = false) => {
  return useQuery({
    queryKey: ['opsAuditLogs', params],
    queryFn: () => opsService.getAuditLogs(params),
    enabled,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};
