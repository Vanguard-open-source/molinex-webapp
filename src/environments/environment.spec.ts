import { environment } from './environment.production';

describe('production environment release configuration', () => {
  const apiUrl = new URL(environment.apiBaseUrl);

  it('uses an HTTPS API under the versioned path', () => {
    expect(environment.production).toBe(true);
    expect(apiUrl.protocol).toBe('https:');
    expect(apiUrl.pathname.replace(/\/$/, '')).toBe('/api/v1');
  });

  it('rejects local and mock API hosts', () => {
    expect(['localhost', '127.0.0.1', '::1']).not.toContain(apiUrl.hostname);
    expect(apiUrl.hostname.toLowerCase()).not.toContain('mock');
    expect(environment.apiBaseUrl.toLowerCase()).not.toContain('mock');
  });
});
