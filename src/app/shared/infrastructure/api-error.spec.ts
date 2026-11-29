import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorKey, toApiError } from './api-error';

describe('toApiError', () => {
  it('keeps the localized explanation of a problem detail', () => {
    const error = toApiError(
      new HttpErrorResponse({
        status: 409,
        error: { code: 'MACHINE_CONFLICT', detail: 'The code is already registered.' },
      }),
    );

    expect(error.status).toBe(409);
    expect(error.code).toBe('MACHINE_CONFLICT');
    expect(error.explanation).toBe('The code is already registered.');
    expect(apiErrorKey(error)).toBe('errors.conflict');
  });

  it('separates an unreachable API from an unreadable answer', () => {
    expect(apiErrorKey(toApiError(new HttpErrorResponse({ status: 0 })))).toBe('errors.network');
    expect(apiErrorKey(toApiError(new Error('Weight must not be negative.')))).toBe(
      'errors.service',
    );
  });
});
