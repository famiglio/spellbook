/**
 * @file Tests `.gitattributes` with the real Git.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createSandbox, PACKAGE, type Sandbox } from './git.js';

const ATTRIBUTES = readFileSync(path.join(PACKAGE, '.gitattributes'), 'utf8');

describe('.gitattributes', () => {
  let sandbox: Sandbox;

  beforeEach(() => {
    sandbox = createSandbox();
    sandbox.write('.gitattributes', ATTRIBUTES);
  });

  afterEach(() => {
    sandbox.remove();
  });

  /**
   * Reads an attribute of a file.
   *
   * @param name - Such as `eol` or `binary`.
   * @param file - The path of the file, which can be missing.
   * @returns The value that Git gives it.
   */
  function attribute(name: string, file: string): string | undefined {
    return sandbox
      .git('check-attr', name, '--', file)
      .stdout.trim()
      .split(': ')
      .at(-1);
  }

  it('has only lines that Git understands', () => {
    expect(sandbox.git('check-attr', '--all', '--', 'a.ts').stderr).toBe('');
  });

  it.each([
    ['a.ts', 'lf'],
    ['script.sh', 'lf'],
    ['no-extension', 'lf'],
    ['run.bat', 'crlf'],
    ['nested/run.cmd', 'crlf'],
  ])('checks out %s with %s', (file, eol) => {
    expect(attribute('eol', file)).toBe(eol);
  });

  it.each(['a.ts', 'run.bat', 'icon.svg'])(
    'stores the CRLF lines of %s as LF',
    (file) => {
      sandbox.write(file, 'one\r\ntwo\r\n');
      sandbox.git('add', file);

      expect(sandbox.git('cat-file', 'blob', `:${file}`).stdout).toBe(
        'one\ntwo\n',
      );
    },
  );

  it.each(['photo.png', 'font.woff2', 'paper.pdf', 'clip.mp4', 'files.zip'])(
    'keeps the bytes of %s',
    (file) => {
      sandbox.write(file, 'one\r\ntwo\r\n');
      sandbox.git('add', file);

      expect(attribute('binary', file)).toBe('set');
      expect(sandbox.git('cat-file', 'blob', `:${file}`).stdout).toBe(
        'one\r\ntwo\r\n',
      );
    },
  );

  it.each([
    ['a.py', 'python'],
    ['README.md', 'markdown'],
    ['a.scss', 'css'],
    ['a.html', 'html'],
    ['a.sh', 'bash'],
  ])('shows the sections of %s in diffs as %s', (file, language) => {
    expect(attribute('diff', file)).toBe(language);
  });

  it.each(['pnpm-lock.yaml', 'Cargo.lock', 'uv.lock'])(
    'marks %s as generated, and keeps its diff readable',
    (file) => {
      expect(attribute('linguist-generated', file)).toBe('true');
      expect(attribute('binary', file)).toBe('unspecified');
    },
  );
});
