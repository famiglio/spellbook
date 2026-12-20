/**
 * @file Tests `.gitignore` with the real Git.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createSandbox, PACKAGE, type Sandbox } from './git.js';

describe('.gitignore', () => {
  let sandbox: Sandbox;

  beforeAll(() => {
    sandbox = createSandbox();
    sandbox.write(
      '.gitignore',
      readFileSync(path.join(PACKAGE, '.gitignore'), 'utf8'),
    );
  });

  afterAll(() => {
    sandbox.remove();
  });

  /**
   * Says whether Git ignores a file.
   *
   * @param file - The path of the file, which can be missing.
   * @returns Whether a pattern ignores it.
   */
  function isIgnored(file: string): boolean {
    const { status, stderr } = sandbox.git('check-ignore', '--quiet', file);
    // 0 is ignored and 1 is not: any other code is an error of Git.
    if (status !== 0 && status !== 1) throw new Error(stderr);
    return status === 0;
  }

  it.each([
    '.env',
    '.env.local',
    '.env.production',
    '.env.keys',
    'apps/web/.env',
    'server.key',
    'certs/server.pem',
    'id_ed25519',
    'credentials.json',
  ])('keeps the secret file %s out of Git', (file) => {
    expect(isIgnored(file)).toBe(true);
  });

  it.each([
    'node_modules/react/index.js',
    'packages/ui/dist/index.js',
    'coverage/lcov.info',
    '.turbo/cache/a.json',
    'tsconfig.tsbuildinfo',
    'debug.log',
    '.DS_Store',
    'Thumbs.db',
    'README.md:Zone.Identifier',
    '.idea/workspace.xml',
    '.vscode/private.json',
    '.claude/settings.local.json',
    '.coderabbit-backup/a.json',
    '.agents/plugins/rede/plugin.json',
    '.yarn/cache/a.zip',
  ])('ignores %s', (file) => {
    expect(isIgnored(file)).toBe(true);
  });

  it.each([
    '.env.example',
    '.env.template',
    '.vscode/settings.json',
    '.vscode/extensions.json',
    '.claude/settings.json',
    '.coderabbit.yaml',
    '.coderabbit/rules.md',
    '.yarn/patches/a.patch',
    'pnpm-lock.yaml',
    'src/index.ts',
    'src/environment.ts',
    'AGENTS.md',
  ])('keeps %s in Git', (file) => {
    expect(isIgnored(file)).toBe(false);
  });
});
