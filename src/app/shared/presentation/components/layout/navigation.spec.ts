import { navigationFor } from './navigation';
const paths = (
  role: 'administrator' | 'operator' | 'technician',
  features: ReadonlySet<string> | null,
) => navigationFor(role, features).flatMap((group) => group.items.map((item) => item.path));
describe('Role and plan navigation', () => {
  it('offers only account and administration actions while capabilities are unknown', () => {
    expect(paths('administrator', null)).not.toContain('/assets/machinery');
    expect(paths('administrator', null)).toContain('/iam/team');
    expect(paths('technician', null)).toContain('/iam/mills');
  });
  it('combines the role with published capabilities', () => {
    const features = new Set([
      'PRODUCTION_RECORDS',
      'MAINTENANCE_MANAGEMENT',
      'ALERTS_AND_RECOMMENDATIONS',
    ]);
    expect(paths('operator', features)).toContain('/production');
    expect(paths('operator', features)).not.toContain('/intelligence/alerts');
    expect(paths('technician', features)).toContain('/intelligence/alerts');
    expect(paths('technician', features)).not.toContain('/production');
    expect(paths('technician', features)).not.toContain('/iam/team');
  });
});
