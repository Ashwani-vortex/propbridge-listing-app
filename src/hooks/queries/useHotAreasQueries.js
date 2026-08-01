import { useQuery } from '@tanstack/react-query';
import { getHotAreasAndDeals, getDldAnalytics } from '../../services/dldAnalyticsService';

/**
 * Hook to retrieve hot areas and deals analytics from DLD.
 */
export const useHotAreasAndDealsQuery = () => {
  return useQuery({
    queryKey: ['hotAreasAndDeals'],
    queryFn: async () => {
      const response = await getHotAreasAndDeals();
      return response;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });
};

/**
 * Hook to retrieve DLD analytics datasets.
 */
export const useDldAnalyticsQuery = (params = {}) => {
  const mergedParams = {
    start_date: '2026-04-20',
    end_date: '2026-05-20',
    ...params
  };
  return useQuery({
    queryKey: ['dldAnalytics', mergedParams],
    queryFn: async () => {
      const response = await getDldAnalytics(mergedParams);
      return response;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    retry: (failureCount, error) => {
      if (error?.status === 404 || error?.status === 401) return false;
      return failureCount < 2;
    },
  });
};

