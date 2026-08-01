import { useQuery } from '@tanstack/react-query';
import apiClient from '../../services/apiClient';

export const useUsersDropdownQuery = () => {
  return useQuery({
    queryKey: ['users', 'dropdown'],
    queryFn: async () => {
      const response = await apiClient.get('auth/users/dropdown');
      return response.data?.data || response.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
};

