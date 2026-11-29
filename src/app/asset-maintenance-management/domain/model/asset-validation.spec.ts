import { MachineCode } from './machine-code';
import { MaintenanceDescription } from './maintenance-description';

describe('Asset value objects and backend storage limits', () => {
  it('preserves machine code normalization', () => {
    expect(new MachineCode('  mch-001  ').value).toBe('MCH-001');
  });

  it.each([31, 50])('accepts a machine code of %i characters', (length) => {
    expect(new MachineCode('M'.repeat(length)).value).toHaveLength(length);
  });

  it.each(['', '   ', 'M'.repeat(51)])('rejects an empty or oversized machine code', (code) => {
    expect(() => new MachineCode(code)).toThrow();
  });

  it('trims maintenance descriptions without changing their content', () => {
    expect(new MaintenanceDescription('  Inspect cooling and lubrication  ').value).toBe(
      'Inspect cooling and lubrication',
    );
  });

  it.each([501, 2000])('accepts a maintenance description of %i characters', (length) => {
    expect(new MaintenanceDescription('D'.repeat(length)).value).toHaveLength(length);
  });

  it.each(['', '   ', 'D'.repeat(2001)])(
    'rejects an empty or oversized description',
    (description) => {
      expect(() => new MaintenanceDescription(description)).toThrow();
    },
  );
});
