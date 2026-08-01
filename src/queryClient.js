import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes — no refetch within this window
      staleTime: 5 * 60 * 1000,

      // Keep unused cache entries alive for 30 minutes so navigating back is instant
      gcTime: 30 * 60 * 1000,

      // Retry failed requests once, with a short delay before the retry
      retry: 1,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),

      // Don't re-fetch just because the user switched browser tabs
      refetchOnWindowFocus: false,

      // Re-fetch when reconnecting after offline — keeps data fresh
      refetchOnReconnect: true,

      // Use previous (stale) data as placeholder while new data loads → no
      // loading flash when the same query is re-used on a different page
      placeholderData: (previousData) => previousData,
    },
    mutations: {
      // Never auto-retry mutations — side effects should be explicit
      retry: 0,
    },
  },
});
