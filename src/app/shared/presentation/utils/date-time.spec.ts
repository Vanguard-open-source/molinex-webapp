import { vi } from 'vitest';
import { toDateTimeLocal } from './date-time';

describe('local date and time inputs', () => {
  it.each([
    { timestamp: '2026-11-20T02:15:00Z', offset: 300, expected: '2026-11-19T21:15' },
    { timestamp: '2026-11-20T21:30:00Z', offset: -330, expected: '2026-11-21T03:00' },
  ])(
    'keeps the correct local day and minute at offset $offset',
    ({ timestamp, offset, expected }) => {
      const date = new Date(timestamp);
      vi.spyOn(date, 'getTimezoneOffset').mockReturnValue(offset);

      expect(toDateTimeLocal(date)).toBe(expected);
      expect(date.toISOString()).toBe(timestamp.replace('Z', '.000Z'));
    },
  );

  it('round-trips a date entered at local midnight', () => {
    const input = '2026-11-20T00:05';
    const date = new Date(input);

    expect(toDateTimeLocal(date)).toBe(input);
    expect(new Date(toDateTimeLocal(date)).getTime()).toBe(date.getTime());
  });
});
