import { QueryClient } from '@tanstack/react-query';
import { isNetworkError, isApiError } from '@api/errors';
import { QUERY_GC_TIME, QUERY_STALE_TIME } from '@constants/index';

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isNetworkError(error) && error.isOffline) return false;
  if (isApiError(error)) {
    if ([401, 403, 404].includes(error.statusCode)) return false;
    return error.isRetryable && failureCount < 3;
  }
  return failureCount < 3;
}

function retryDelay(attempt: number): number {
  return Math.min(1000 * 2 ** attempt, 30000);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME.LIST,
      gcTime: QUERY_GC_TIME,
      retry: shouldRetry,
      retryDelay,
      refetchOnWindowFocus: false,
      refetchOnReconnect: 'always',
    },
    mutations: {
      retry: (count, error) => shouldRetry(count, error),
      retryDelay,
    },
  },
});
