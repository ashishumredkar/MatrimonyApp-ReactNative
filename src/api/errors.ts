export class NetworkError extends Error {
  readonly isOffline: boolean;
  readonly isTimeout: boolean;
  constructor(message: string, isOffline = false, isTimeout = false) {
    super(message); this.name = 'NetworkError'; this.isOffline = isOffline; this.isTimeout = isTimeout;
  }
}
export class ApiError extends Error {
  readonly statusCode: number; readonly code: string; readonly isRetryable: boolean;
  constructor(message: string, statusCode: number, code: string, isRetryable = false) {
    super(message); this.name = 'ApiError'; this.statusCode = statusCode; this.code = code; this.isRetryable = isRetryable;
  }
}
export function isNetworkError(e: unknown): e is NetworkError { return e instanceof NetworkError; }
export function isApiError(e: unknown): e is ApiError { return e instanceof ApiError; }
export function shouldRetry(e: unknown): boolean {
  if (isNetworkError(e)) return !e.isOffline;
  if (isApiError(e)) return e.isRetryable;
  return false;
}
