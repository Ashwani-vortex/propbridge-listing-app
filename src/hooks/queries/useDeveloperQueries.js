import { useQuery } from '@tanstack/react-query';
import { getDeveloperProjects } from '../../services/developersApi';

/**
 * Hook to retrieve developer portfolio and project records.
 * @param {string} developerId - UUID of the target developer
 */
export const useDeveloperPortfolio = (developerId) => {
  return useQuery({
    queryKey: ['developers', developerId, 'projects'],
    queryFn: async () => {
      if (!developerId) return null;
      const response = await getDeveloperProjects(developerId);
      return response.data || response;
    },
    enabled: !!developerId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
