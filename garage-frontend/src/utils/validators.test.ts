import { describe, expect, test } from 'vitest';
import { isEmail, isTenDigitPhone } from './validators';
import { formatMoney } from './formatters';

describe('validators', () => {
  test('checks email and phone', () => {
    expect(isEmail('ada@garage.com')).toBe(true);
    expect(isEmail('not-an-email')).toBe(false);
    expect(isTenDigitPhone('5550101001')).toBe(true);
    expect(isTenDigitPhone('555-0101')).toBe(false);
  });

  test('formats money', () => {
    expect(formatMoney(210, 'USD')).toContain('210');
  });
});
