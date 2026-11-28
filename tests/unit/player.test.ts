import { clampSeconds } from '../../src/utils/player';

describe('player position helpers', () => {
  it('clamps seek positions to zero and duration', () => {
    expect(clampSeconds(-15, 300)).toBe(0);
    expect(clampSeconds(315, 300)).toBe(300);
    expect(clampSeconds(42, 300)).toBe(42);
  });

  it('handles invalid values safely', () => {
    expect(clampSeconds(Number.NaN, 300)).toBe(0);
    expect(clampSeconds(10, Number.NaN)).toBe(0);
  });
});
