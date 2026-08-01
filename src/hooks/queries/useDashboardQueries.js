import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboardService';

export const useDashboardQuery = (period = '30d') => {
  return useQuery({
    queryKey: ['dashboardData', period],
    queryFn: () => dashboardService.getDashboardData(period),
    staleTime: 1000 * 60 * 5, // 5 minutes
    // Don't retry on 404 (backend route not yet live) or 401 (unauthenticated)
    retry: (failureCount, error) => {
      if (error?.status === 404 || error?.status === 401) return false;
      return failureCount < 2;
    },
  });
};
