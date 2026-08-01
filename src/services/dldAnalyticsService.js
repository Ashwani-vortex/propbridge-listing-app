import api from './apiClient';

export const formatAvgPrice = (priceVal) => {
  if (!priceVal) return '0';
  if (typeof priceVal === 'string') return priceVal; // Already formatted
  if (priceVal >= 1000000) {
    return `${(priceVal / 1000000).toFixed(1)}M`;
  }
  if (priceVal >= 1000) {
    return `${(priceVal / 1000).toFixed(0)}K`;
  }
  return priceVal.toString();
};

/**
 * Format helper for average Price per Sqft
 */
export const formatAvgSqft = (sqftVal) => {
  if (!sqftVal) return 'AED 0';
  if (typeof sqftVal === 'string') return sqftVal; // Already formatted
  return `AED ${Number(sqftVal).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
};

/**
 * Fetches and adapts consolidated DLD analytics data
 */
export const getDldAnalytics = async (params = {}) => {
  try {
    const response = await api.get('/v1/analytics/dld', { params });
    
    // Support standard response formats and nested data envelopes
    const payload = response?.data || response || {};

    return {
      stats: payload.stats || {},
      priceDistribution: payload.priceDistribution || [],
      roomDemand: payload.roomDemand || [],
      topAreas: (payload.topAreas || []).map((area) => ({
        ...area,
        avgSqft: formatAvgSqft(area.avgSqft),
        avgPrice: formatAvgPrice(area.avgPrice),
      })),
    };
  } catch (error) {
    console.error('[dldAnalyticsService] getDldAnalytics error:', error);
    throw error;
  }
};


export const getHotAreasAndDeals = async () => {
  try {
    const response = await api.get('/v1/analytics/hot-areas-deals');
    return response?.data || response || {};
  } catch (error) {
    console.error('[dldAnalyticsService] getHotAreasAndDeals error:', error);
    throw error;
  }
};

