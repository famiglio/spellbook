import { double } from '../src/double.js';

describe('double', () => {
  it('doubles a number', () => {
    expect(double(2)).toBe(4);
  });
});
