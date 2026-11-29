import { toHttpParams } from './query-params';
describe('Optional API filters', () => {
  it('omits missing filters while preserving zero false and encoded values', () => {
    const params = toHttpParams({
      missing: null,
      absent: undefined,
      empty: '',
      zero: 0,
      active: false,
      name: 'DEMO A&B',
    });
    expect(params.keys().sort()).toEqual(['active', 'name', 'zero']);
    expect(params.get('zero')).toBe('0');
    expect(params.get('active')).toBe('false');
    expect(params.get('name')).toBe('DEMO A&B');
    expect(params.toString()).toContain('name=DEMO%20A%26B');
  });
});
