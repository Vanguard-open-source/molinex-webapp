import { isPublicRequest } from './iam.interceptor';
import { safeReturnUrl } from './return-url';
describe('Public api and return boundaries', () => {
  it('keeps staff creation private and guest checkout public', () => {
    expect(isPublicRequest('POST', '/users')).toBe(false);
    expect(isPublicRequest('POST', '/registrations')).toBe(true);
    expect(isPublicRequest('POST', '/purchases/abc-123/checkout')).toBe(true);
    expect(isPublicRequest('GET', '/plans')).toBe(true);
    expect(isPublicRequest('PUT', '/plans')).toBe(false);
  });
  it('allows local feature pages but rejects external and authentication loops', () => {
    expect(safeReturnUrl('/reports?from=2026-11-01')).toContain('/reports');
    expect(safeReturnUrl('//example.test')).toBeNull();
    expect(safeReturnUrl('https://example.test')).toBeNull();
    expect(safeReturnUrl('/iam/sign-in')).toBeNull();
  });
});
