import { HttpErrorResponse } from '@angular/common/http';

/**
 * Failure returned by the Molinex API. It keeps the RFC 9457 problem fields the backend
 * localizes according to the Accept-Language header.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null = null,
    readonly detail: string | null = null,
    readonly details: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** The most specific localized explanation the backend sent, if any. */
  get explanation(): string | null {
    const parts = [this.detail, this.details].filter(
      (part, index, all): part is string => !!part && all.indexOf(part) === index,
    );
    return parts.length ? parts.join(' — ') : null;
  }
}

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;

/** Status of failures that did not come from an HTTP exchange, such as an unreadable response. */
const NOT_AN_HTTP_FAILURE = -1;

/** Translates any failure into an {@link ApiError}. Status 0 means the API was not reached. */
export function toApiError(error: unknown, operation = 'Request failed'): ApiError {
  if (error instanceof ApiError) return error;
  if (!(error instanceof HttpErrorResponse)) return new ApiError(operation, NOT_AN_HTTP_FAILURE);
  const body: Record<string, unknown> =
    error.error && typeof error.error === 'object' ? error.error : {};
  const reason = error.status === 404 ? 'Resource not found' : error.status || 'Unexpected error';
  return new ApiError(
    `${operation}: ${reason}`,
    error.status,
    text(body['code']),
    text(body['detail']),
    text(body['details']),
  );
}

const ERROR_KEYS: Record<number, string> = {
  0: 'errors.network',
  400: 'errors.invalid',
  401: 'errors.unauthorized',
  403: 'errors.forbidden',
  404: 'errors.not-found',
  409: 'errors.conflict',
  422: 'errors.business-rule',
  503: 'errors.unavailable',
};

/** Translation key that describes a failure by its HTTP status. */
export function apiErrorKey(error: ApiError | null): string {
  return (error && ERROR_KEYS[error.status]) || 'errors.service';
}
