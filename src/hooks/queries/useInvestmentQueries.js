import { useQuery } from '@tanstack/react-query';
import { investmentService } from '../../services/investmentService';

export const useAreaComparisonQuery = () => {
  return useQuery({
    queryKey: ['tools', 'area-comparison'],
    queryFn: async () => {
      const response = await investmentService.getAreaComparison();
      return response.data || response || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

export const useMortgageBenchmarksQuery = (params) => {
  return useQuery({
    queryKey: ['tools', 'mortgage-benchmarks', params],
    queryFn: async () => {
      const response = await investmentService.getMortgageBenchmarks(params);
      return response || { data: [] };
    },
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

export const useRentalYieldsQuery = () => {
  return useQuery({
    queryKey: ['tools', 'rental-yields'],
    queryFn: async () => {
      const response = await investmentService.getRentalYields();
      return response.data || response || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};
