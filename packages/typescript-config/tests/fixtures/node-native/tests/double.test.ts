import assert from 'node:assert/strict';
import { test } from 'node:test';

import { double } from '../src/double.ts';

test('doubles a number', () => {
  assert.equal(double(2), 4);
});
