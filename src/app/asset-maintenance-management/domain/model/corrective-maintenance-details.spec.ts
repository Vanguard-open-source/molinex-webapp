import { CorrectiveMaintenanceDetails } from './corrective-maintenance-details';

const details = {
  failure: '  Excessive vibration  ',
  cause: null,
  actionTaken: '  Replace the bearing  ',
  downtimeMinutes: null,
};

describe('Corrective maintenance API values', () => {
  it('accepts unknown cause and downtime without inventing values', () => {
    const value = new CorrectiveMaintenanceDetails(details);

    expect(value.failure).toBe('Excessive vibration');
    expect(value.actionTaken).toBe('Replace the bearing');
    expect(value.cause).toBeNull();
    expect(value.downtimeMinutes).toBeNull();
  });

  it('normalizes a blank optional cause to null', () => {
    expect(new CorrectiveMaintenanceDetails({ ...details, cause: '   ' }).cause).toBeNull();
  });

  it('preserves zero downtime as a known measurement', () => {
    expect(
      new CorrectiveMaintenanceDetails({ ...details, downtimeMinutes: 0 }).downtimeMinutes,
    ).toBe(0);
  });

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects downtime that cannot be sent as a nonnegative backend integer',
    (downtimeMinutes) => {
      expect(() => new CorrectiveMaintenanceDetails({ ...details, downtimeMinutes })).toThrow();
    },
  );

  it.each(['failure', 'actionTaken'] as const)(
    'requires %s even when optional values are unknown',
    (field) => {
      expect(() => new CorrectiveMaintenanceDetails({ ...details, [field]: '   ' })).toThrow();
    },
  );
});
