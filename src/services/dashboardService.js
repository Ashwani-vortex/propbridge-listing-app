import api from './apiClient';

export const dashboardService = {
  getDashboardData: async (period = '30d') => {
    const params = { period };
    return api.get('/v1/dashboard', { params });
  }
};
