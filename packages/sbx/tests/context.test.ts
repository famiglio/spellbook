/**
 * @file Tests for the context of the current process: colors and output.
 */

import { PassThrough } from 'node:stream';

import { describe, expect, it } from 'vitest';

import { chalkFor, ignoreClosedPipe } from '../src/index.js';

/**
 * Creates an error like the ones that Node.js streams emit.
 * @param code - The Node.js error code, such as `EPIPE`.
 * @returns An error that carries the code.
 */
function errorWith(code: string): NodeJS.ErrnoException {
  return Object.assign(new Error(code), { code });
}

describe('chalkFor', () => {
  it('turns the colors off with NO_COLOR', () => {
    expect(chalkFor({ NO_COLOR: '1' }).level).toBe(0);
    expect(chalkFor({ NO_COLOR: 'true' }).red('a')).toBe('a');
  });

  it('ignores an empty NO_COLOR', () => {
    expect(chalkFor({ NO_COLOR: '' })).toBe(chalkFor({}));
  });

  it('lets FORCE_COLOR keep the colors', () => {
    expect(chalkFor({ NO_COLOR: '1', FORCE_COLOR: '1' })).toBe(chalkFor({}));
  });
});

describe('ignoreClosedPipe', () => {
  it('ignores the error of a reader that went away', () => {
    const stream = new PassThrough();
    ignoreClosedPipe(stream);

    expect(() => stream.emit('error', errorWith('EPIPE'))).not.toThrow();
    expect(() =>
      stream.emit('error', errorWith('ERR_STREAM_DESTROYED')),
    ).not.toThrow();
  });

  it('throws the other errors', () => {
    const stream = new PassThrough();
    ignoreClosedPipe(stream);

    expect(() => stream.emit('error', errorWith('EACCES'))).toThrow('EACCES');
  });
});
