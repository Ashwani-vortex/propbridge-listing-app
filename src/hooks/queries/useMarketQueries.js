import { useQuery } from '@tanstack/react-query';
import { marketService } from '../../services/marketService';

export const useMarketAnalyticsQuery = (area, status) => {
  return useQuery({
    queryKey: ['marketAnalytics', area, status],
    queryFn: () => marketService.getMarketAnalytics(area, status),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
