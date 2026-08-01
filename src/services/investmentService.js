import api from './apiClient';

export const investmentService = {
  getAreaComparison: () => api.get('/v1/tools/area-comparison'),
  getMortgageBenchmarks: (params) => api.get('/v1/tools/mortgage-benchmarks', { params }),
  getRentalYields: () => api.get('/v1/tools/rental-yields'),
};
