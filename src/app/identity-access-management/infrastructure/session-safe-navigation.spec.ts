import { safeReturnUrl } from './return-url';
describe('authentication return navigation', () => {
  it('retains a protected local destination and rejects external or login loops', () => {
    expect(safeReturnUrl('/production/history?from=2026-11-01')).toBe(
      '/production/history?from=2026-11-01',
    );
    for (const url of [
      'https://example.test',
      '//example.test',
      '/iam/sign-in',
      '/commercial/purchase',
    ])
      expect(safeReturnUrl(url)).toBeNull();
  });
});
