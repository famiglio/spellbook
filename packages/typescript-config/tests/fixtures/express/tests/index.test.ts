import { expect, it } from 'vitest';

import { double } from '../src/double.js';

it('doubles a number', () => {
  expect(double(2)).toBe(4);
});
