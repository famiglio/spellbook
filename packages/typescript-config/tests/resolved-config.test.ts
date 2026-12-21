/**
 * @file Snapshots of the settings each preset resolves to, as
 * `tsc --showConfig` reports them. A change to a preset or a layer shows up
 * here as a snapshot diff.
 */

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { afterAll, beforeAll, describe, it } from 'vitest';

import {
  createScratchFolder,
  EXPORTED_PRESETS,
  PACKAGE_DIR,
  runNode,
  tscOf,
} from './helpers.js';

/**
 * Scratch folder for the projects that extend each preset.
 */
const TMP_DIR = path.join(PACKAGE_DIR, 'tests', '.tmp-resolved');

/**
 * The `tsc` script of TypeScript 6.
 */
const TSC = tscOf('typescript');

/**
 * Settings that `tsc --showConfig` reports.
 */
interface ShownConfig {
  /**
   * TypeScript compiler options from `tsc --showConfig`.
   */
  readonly compilerOptions: Record<string, unknown>;
  /**
   * Include patterns.
   */
  readonly include?: readonly string[];
  /**
   * Exclude patterns.
   */
  readonly exclude?: readonly string[];
}

beforeAll(() => {
  createScratchFolder(TMP_DIR);
});

afterAll(() => {
  rmSync(TMP_DIR, { recursive: true, force: true });
});

describe('resolved settings', () => {
  it.concurrent.for(EXPORTED_PRESETS)('%s', async (preset, { expect }) => {
    const project = path.join(
      TMP_DIR,
      'projects',
      preset.replaceAll(/\W/g, '-'),
    );
    mkdirSync(path.join(project, 'src'), { recursive: true });
    // Every preset includes at least one of these files.
    // A test: the folder has the name of a preset of this package.
    // nosec: AIK_ts_generic_path_traversal
    writeFileSync(path.join(project, 'src', 'index.ts'), 'export {};\n');
    // A test: the folder has the name of a preset of this package.
    // nosec: AIK_ts_generic_path_traversal
    writeFileSync(path.join(project, 'app.config.ts'), 'export {};\n');
    // A test/ preset is used after a check/ preset, so resolve it that way.
    const presets = preset.startsWith('test/')
      ? ['check/node-library.json', preset]
      : [preset];
    writeFileSync(
      // A test: the folder has the name of a preset of this package.
      // nosec: AIK_ts_generic_path_traversal
      path.join(project, 'tsconfig.json'),
      JSON.stringify({
        extends: presets.map((name) => `@famiglio/typescript-config/${name}`),
      }),
    );

    const result = await runNode([TSC, '--showConfig', '-p', project], project);
    expect(result.ok, result.output).toBe(true);

    // Keep only the settings: the file list depends on the scratch project.
    const { compilerOptions, include, exclude } = JSON.parse(
      result.output,
    ) as ShownConfig;
    const resolved = JSON.stringify(
      { compilerOptions, include, exclude },
      undefined,
      2,
    ).replaceAll(project.replaceAll('\\', '/'), '${configDir}');

    expect(resolved).toMatchSnapshot();
  });
});
