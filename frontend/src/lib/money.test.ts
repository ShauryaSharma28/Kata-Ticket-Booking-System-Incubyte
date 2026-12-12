import { calculateTotal, formatPrice } from './money';

describe('formatPrice', () => {
  it('formats whole rupees without decimals', () => {
    expect(formatPrice(2499)).toBe('₹2,499');
  });

  it('keeps paise when there are any', () => {
    expect(formatPrice(24.5)).toBe('₹24.50');
  });

  it('shows free events as Free', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('calculateTotal', () => {
  it('multiplies in whole paise so there is no floating-point drift', () => {
    expect(calculateTotal(24.99, 3)).toBe(74.97);
    expect(calculateTotal(0.1, 3)).toBe(0.3);
  });
});
