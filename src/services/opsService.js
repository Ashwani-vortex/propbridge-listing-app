import api from './apiClient';

export const opsService = {
  getCompliance: () => api.get('/v1/ops/compliance'),
  getPortalHealth: () => api.get('/v1/ops/portal-health'),
  getAgentPerformance: () => api.get('/v1/ops/agent-performance'),
  getAutomationRules: () => api.get('/v1/ops/automation'),
  getAlerts: () => api.get('/v1/ops/alerts'),
  getAuditLogs: (params) => api.get('/v1/ops/audit-logs', { params }),
};
