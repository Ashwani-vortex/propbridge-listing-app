import { useQuery } from '@tanstack/react-query';
import { api } from '../../services';

const QUERY_KEYS = {
  FILTER_OPTIONS: ['listings', 'filter-options'],
  PROJECT_FILTER_OPTIONS: ['projects', 'filter-options'],
};

/**
 * Hook for fetching dynamic listings filter options.
 * Cached for 30 minutes to reduce network overhead.
 */
export const useListingFiltersQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.FILTER_OPTIONS,
    queryFn: async () => {
      const response = await api.get('/v1/listings/filter-options');
      // Unwrap data depending on response structure
      return response.data?.data || response.data || response;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    placeholderData: {
      emirates: [],
      property_types: [],
      statuses: [],
      agents: [],
      price_range: { min: 0, max: 0 },
      size_range: { min: 0, max: 0 },
    },
  });
};

/**
 * Hook for fetching dynamic offplan project filter options.
 * Cached for 30 minutes to match backend cache lifecycle.
 */
export const useProjectFiltersQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.PROJECT_FILTER_OPTIONS,
    queryFn: async () => {
      const response = await api.get('/v1/projects/filter-options');
      return response.data || response;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    placeholderData: {
      developers: [],
      communities: [],
      project_types: [],
      completion_statuses: [],
      bedroom_range: { min: 0, max: 6 },
    },
  });
};
