import { describe, expect, it } from 'vitest';
import { passwordFits } from './password-policy';
describe('registration password byte limit', () => {
  it('accepts 72 ASCII bytes and rejects 73', () => {
    expect(passwordFits('a'.repeat(72))).toBe(true);
    expect(passwordFits('a'.repeat(73))).toBe(false);
  });
  it('counts UTF-8 bytes rather than characters', () => {
    expect(passwordFits('\u00e9'.repeat(36))).toBe(true);
    expect(passwordFits('\u00e9'.repeat(37))).toBe(false);
  });
});
