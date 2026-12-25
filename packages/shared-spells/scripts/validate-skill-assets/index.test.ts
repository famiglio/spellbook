/**
 * @file Tests the validate-skill-assets script, with a temporary folder.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { findProblems } from './find-problems.ts';
import { run } from './index.ts';

const CONFIG = [
  "import { config } from '@acme/tool';",
  '',
  'export default {',
  '  ...config,',
  '  strict: true,',
  '};',
  '',
].join('\n');

const SKILL = [
  '1. Copy the files:',
  '',
  '   ```sh',
  '   cp -n node_modules/@acme/tool/assets/tool.config.mjs tool.config.mjs',
  '   cp -n node_modules/@acme/tool/assets/.config/tool.yaml .config/tool.yaml',
  '   ```',
  '',
].join('\n');

describe('validate-skill-assets', () => {
  let packages: string;
  let root: string;

  /**
   * Writes a file of the example package.
   *
   * @param file - The path in the package.
   * @param text - The content.
   */
  function write(file: string, text: string): void {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }

  beforeEach(() => {
    packages = mkdtempSync(path.join(tmpdir(), 'validate-skill-assets-'));
    root = path.join(packages, 'tool');
    write(
      'package.json',
      JSON.stringify({ name: '@acme/tool', files: ['assets/**'] }),
    );
    write('assets/tool.config.mjs', CONFIG);
    write('assets/.config/tool.yaml', 'strict: true\n');
    write('skills/configure-tool/SKILL.md', SKILL);
    vi.spyOn(console, 'log').mockReturnValue();
    vi.spyOn(console, 'error').mockReturnValue();
  });

  afterEach(() => {
    rmSync(packages, { recursive: true });
  });

  it('accepts a skill that copies every asset', () => {
    expect(findProblems(root)).toEqual([]);
    expect(run([], packages)).toBe(0);
  });

  it('accepts an empty asset, such as a dictionary without words', () => {
    write('assets/.config/tool.yaml', '');

    expect(findProblems(root)).toEqual([]);
  });

  it('accepts a package without assets', () => {
    rmSync(path.join(root, 'assets'), { recursive: true });
    write('package.json', JSON.stringify({ name: '@acme/tool' }));
    write('skills/configure-tool/SKILL.md', 'Import the package.\n');

    expect(findProblems(root)).toEqual([]);
  });

  it('reports an asset that the skill does not use', () => {
    write('assets/other.config.mjs', 'export {};\n');
    // The name alone is not enough: the skill must copy it from the package.
    write(
      'skills/configure-tool/SKILL.md',
      `${SKILL}\nWrite other.config.mjs.\n`,
    );

    expect(findProblems(root)).toEqual([
      expect.stringContaining('does not use assets/other.config.mjs'),
    ]);
    expect(run([], packages)).toBe(1);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringMatching(/^tool: The skill does not use/),
    );
  });

  it('reports a file that the skill copies and the package does not have', () => {
    rmSync(path.join(root, 'assets/.config/tool.yaml'));

    expect(findProblems(root)).toEqual([
      expect.stringContaining('uses assets/.config/tool.yaml, which does not'),
    ]);
  });

  it('reports a code block with the text of an asset', () => {
    const block = CONFIG.trimEnd().replaceAll(/^/gm, ' '.repeat(3));
    write(
      'skills/configure-tool/SKILL.md',
      `${SKILL}\n   \`\`\`js\n${block}\n   \`\`\`\n`,
    );

    expect(findProblems(root)).toEqual([
      expect.stringContaining('repeats the text of assets/tool.config.mjs'),
    ]);
  });

  it('reports a code block with the whole text of a short asset', () => {
    write(
      'skills/configure-tool/SKILL.md',
      `${SKILL}\n   \`\`\`yaml\n   strict: true\n   \`\`\`\n`,
    );

    expect(findProblems(root)).toEqual([
      expect.stringContaining('repeats the text of assets/.config/tool.yaml'),
    ]);
  });

  it('accepts a short example of a change to an asset', () => {
    write(
      'skills/configure-tool/SKILL.md',
      `${SKILL}\n   \`\`\`js\n   export default {\n     ...config,\n     strict: false,\n   };\n   \`\`\`\n`,
    );

    expect(findProblems(root)).toEqual([]);
  });

  it('reports assets that the package does not publish', () => {
    write(
      'package.json',
      JSON.stringify({ name: '@acme/tool', files: ['dist/**'] }),
    );

    expect(findProblems(root)).toEqual([
      expect.stringContaining('does not publish assets/**'),
    ]);
  });

  it('refuses a folder without packages, and an unknown flag', () => {
    expect(() => run([], root)).toThrow('No package found');
    expect(() => run(['--fix'], packages)).toThrow('--fix');
  });
});
