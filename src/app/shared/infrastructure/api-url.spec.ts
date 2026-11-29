import { environment } from '../../../environments/environment';
import { apiPath, apiUrl, isApiUrl } from './api-url';
describe('Molinex API URL boundaries', () => {
  const base = environment.apiBaseUrl.replace(/\/$/, '');
  it('recognizes the configured api while rejecting prefix lookalikes and third parties', () => {
    expect(isApiUrl(base)).toBe(true);
    expect(isApiUrl(`${base}/machines`)).toBe(true);
    expect(isApiUrl(`${base}?page=1`)).toBe(true);
    expect(isApiUrl(`${base}-other/machines`)).toBe(false);
    expect(isApiUrl('https://example.test/api/v1/machines')).toBe(false);
  });
  it('builds resources and extracts paths independently of query values', () => {
    expect(apiUrl('/machines')).toBe(`${base}/machines`);
    expect(apiPath(`${base}/machines?name=DEMO%20Machine`)).toBe('/machines');
  });
});
