import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/apiClient';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToast } from '../../context/NotificationContext';

export const useSessionQuery = () => {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const response = await api.get('/auth/me');
        const serverData = response.data || response;
        if (!serverData) return null;

        return {
          ...serverData,
          role: (serverData.role || 'user').toLowerCase(),
          permissions: serverData.permissions || []
        };
      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          // User is not authenticated yet: treat as empty session instead of a fatal error.
          useAuthStore.getState().clearAuth();
          localStorage.removeItem('auth_user'); // Legacy cleanup
          localStorage.removeItem('authToken');
          return null;
        }
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  });
};

export const useLoginMutation = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationFn: async ({ email, password }) => {
      const response = await api.post('/auth/login', { email, password });
      const data = response?.data || response;
      if (data?.token) {
        localStorage.setItem('authToken', data.token);
      }

      try {
        const meResponse = await api.get('/auth/me');
        const meData = meResponse.data || meResponse;
        return { loginResponse: response, user: meData };
      } catch (meError) {
        // Clear token since authentication was rejected/unverified
        localStorage.removeItem('authToken');
        throw meError;
      }
    },
    onSuccess: (data) => {
      addToast('Welcome back!', 'success');
      
      const serverData = data.user;
      queryClient.setQueryData(['auth', 'me'], {
        ...serverData,
        role: (serverData.role || 'user').toLowerCase(),
        permissions: serverData.permissions || []
      });
    },
    onError: (error, variables) => {
      if (error.status === 403) {
        addToast(error.message || 'Please verify your email first.', 'warning');
      } else if (error.status === 429) {
        const retrySeconds = error.data?.retry_after_seconds || 60;
        localStorage.setItem('login_rate_limit_reset', String(Date.now() + retrySeconds * 1000));
        if (variables?.email) {
          localStorage.setItem('login_rate_limit_email', variables.email);
        }
        window.dispatchEvent(new CustomEvent('login-rate-limited'));
        
        const retryMinutes = error.data?.retry_after_minutes || Math.ceil(retrySeconds / 60);
        addToast(error.message || `Too many login attempts. Please try again in ${retryMinutes} minutes.`, 'error');
      } else {
        addToast(error.message || 'Login failed', 'error');
      }
    }
  });
};

export const useLogoutMutation = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      useAuthStore.getState().clearAuth();
      localStorage.removeItem('auth_user');
      localStorage.removeItem('authToken');
      sessionStorage.clear();
      queryClient.setQueryData(['auth', 'me'], null); // Clear the cache
      addToast('Logged out successfully', 'success');
    },
    onError: (error) => {
      // Force logout on client side anyway if API fails
      useAuthStore.getState().clearAuth();
      localStorage.removeItem('authToken');
      queryClient.setQueryData(['auth', 'me'], null);
      addToast('Logged out, but encountered an error on the server.', 'warning');
    }
  });
};

export const useRegisterMutation = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationFn: async () => {
      throw new Error(
        'Self-registration is not permitted. Please use your invitation link to register.'
      );
    },
    onError: (error) => {
      addToast(error.message || 'Registration is not available.', 'error');
    },
  });
}

export const useAcceptInvitationMutation = () => {
  const { addToast } = useToast();
  return useMutation({
    mutationFn: async (payload) => {
      const response = await api.post('/auth/register', payload);
      const data = response?.data || response;
      if (data?.token) {
        localStorage.setItem('authToken', data.token);
      }
      return response;
    },
    onSuccess: () => {
      addToast('Registration successful! Welcome aboard.', 'success');
    },
    onError: (error) => {
      addToast(error.message || 'Error accepting invitation', 'error');
    }
  });
};

export const useForgotPasswordMutation = () => {
  const { addToast } = useToast();
  return useMutation({
    mutationFn: async (email) => {
      return await api.post('/auth/forgot-password', { email });
    },
    onError: (error) => {
      addToast(error.message || 'Failed to send password reset email', 'error');
    }
  });
};

export const useResetPasswordMutation = () => {
  const { addToast } = useToast();
  return useMutation({
    mutationFn: async (payload) => {
      return await api.post('/auth/reset-password', payload);
    },
    onError: (error) => {
      addToast(error.message || 'Failed to reset password', 'error');
    }
  });
};
