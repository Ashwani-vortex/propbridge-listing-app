import api from './apiClient';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/';

export const marketService = {
  /**
   * Fetches aggregated market analytics from DLD transactions.
   * GET /api/v1/market-analytics
   */
  getMarketAnalytics: async (area, status) => {
    const params = {};
    if (area && area !== 'All Areas') {
      params.area = area;
    }
    if (status && status !== 'All') {
      params.status = status;
    }

    return api.get('/v1/market-analytics', { params });
  },

  /**
   * Returns the CSV export URL for direct browser download.
   * GET /api/v1/market-analytics/export
   * Uses BASE_URL so it works through the Vite proxy in dev and
   * against the real origin in production.
   */
  getExportUrl: (area = '', status = 'All') => {
    const queryParams = new URLSearchParams();
    if (area && area !== 'All Areas') {
      queryParams.append('area', area);
    }
    if (status && status !== 'All') {
      queryParams.append('status', status);
    }

    // Strip trailing slash from base, then append versioned path
    const base = BASE_URL.replace(/\/$/, '');
    const query = queryParams.toString();
    return `${base}/v1/market-analytics/export${query ? `?${query}` : ''}`;
  },
};
