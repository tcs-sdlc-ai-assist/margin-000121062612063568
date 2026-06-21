/**
 * @file TanStack Query client configuration for the Margin application.
 * @description Exports a pre-configured QueryClient with sensible defaults
 * for stale time, retry behaviour, and refetch strategy.
 */

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
