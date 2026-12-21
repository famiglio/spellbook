/**
 * @file Tests for the tsconfig presets.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * A tsconfig preset, as read from its JSON file.
 */
interface Preset {
  /**
   * Presets that this preset extends, in order.
   */
  readonly extends?: string | readonly string[];
  /**
   * TypeScript compiler options for this preset.
   */
  readonly compilerOptions?: Readonly<Record<string, unknown>>;
}

/**
 * Reads a file of the package.
 *
 * @param file - File path, relative to the package folder.
 * @returns The file content.
 */
function readPackageFile(file: string): string {
  // A test helper: the fixed name of a file of this package.
  // nosec: AIK_ts_generic_path_traversal
  return readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
}

/**
 * Reads and parses a preset of the package.
 *
 * @param file - File path, relative to the package folder.
 * @returns The parsed preset.
 */
function readPreset(file: string): Preset {
  return JSON.parse(readPackageFile(file)) as Preset;
}

/**
 * Lists what a preset extends, as an array.
 *
 * @param preset - The parsed preset.
 * @returns The extended paths, in order.
 */
function extendsOf(preset: Preset): readonly string[] {
  if (preset.extends === undefined) {
    return [];
  }
  return typeof preset.extends === 'string' ? [preset.extends] : preset.extends;
}

/**
 * Parsed `package.json` of `@famiglio/typescript-config`.
 */
const manifest = JSON.parse(readPackageFile('package.json')) as {
  exports: Record<string, string>;
};

/**
 * Exported presets: the subpath consumers import and the file it points to.
 */
const EXPORTS = Object.entries(manifest.exports)
  .filter(([key]) => key !== './package.json')
  .map(([key, target]) => ({ name: key.slice(2), file: target.slice(2) }));

/**
 * Every JSON file in `presets/`, exported or not, relative to the package.
 */
const PRESET_FILES = readdirSync(new URL('../presets', import.meta.url), {
  recursive: true,
})
  .map((entry) => `presets/${String(entry).replaceAll('\\', '/')}`)
  .filter((file) => file.endsWith('.json'));

/**
 * Lists every file a preset inherits from, in the order TypeScript applies
 * them, followed by the preset itself.
 *
 * @param file - Preset path, relative to the package folder.
 * @returns The preset's ancestors and the preset, without duplicates.
 */
function chainOf(file: string): readonly string[] {
  const chain = extendsOf(readPreset(file)).flatMap((parent) =>
    chainOf(path.posix.join(path.posix.dirname(file), parent)),
  );
  return [...new Set([...chain, file])];
}

/**
 * File paths of the exported `build/` presets.
 */
const BUILD = EXPORTS.filter(({ name }) => name.startsWith('build/')).map(
  ({ file }) => file,
);

/**
 * File paths of the exported `check/` presets.
 */
const CHECK = EXPORTS.filter(({ name }) => name.startsWith('check/')).map(
  ({ file }) => file,
);

/**
 * File paths of the exported `test/` presets.
 */
const TEST = EXPORTS.filter(({ name }) => name.startsWith('test/')).map(
  ({ file }) => file,
);

/**
 * File paths of the layers.
 */
const LAYERS = PRESET_FILES.filter((file) =>
  file.startsWith('presets/layers/'),
);

describe('@famiglio/typescript-config (presets)', () => {
  it('exports every preset', () => {
    expect(
      EXPORTS.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual([
      'base.json',
      'build/express.json',
      'build/node-app.json',
      'build/node-library-bundled.json',
      'build/node-library.json',
      'build/node-native.json',
      'build/react-library.json',
      'check/astro.json',
      'check/cloudflare-workers.json',
      'check/express.json',
      'check/nextjs.json',
      'check/node-app.json',
      'check/node-library.json',
      'check/node-native.json',
      'check/react-app.json',
      'check/react-library.json',
      'check/sveltekit.json',
      'check/vite-node.json',
      'test/jest.json',
      'test/node-test.json',
      'test/playwright.json',
      'test/vitest-globals.json',
      'test/vitest.json',
    ]);
  });

  it.each(EXPORTS)('$name points to presets/$name', ({ name, file }) => {
    expect(file).toBe(`presets/${name}`);
    expect(existsSync(new URL(`../${file}`, import.meta.url))).toBe(true);
  });

  it.each(PRESET_FILES)('%s is valid JSON', (file) => {
    expect(() => readPreset(file)).not.toThrow();
  });

  it.each(PRESET_FILES)('%s extends only files that exist', (file) => {
    const parents = extendsOf(readPreset(file));
    for (const parent of parents) {
      const target = path.posix.join(path.posix.dirname(file), parent);
      expect(existsSync(new URL(`../${target}`, import.meta.url))).toBe(true);
    }
  });

  it.each(LAYERS)('%s extends nothing', (file) => {
    expect(readPreset(file).extends).toBeUndefined();
  });

  it.each([...BUILD, ...CHECK])('%s starts from base.json', (file) => {
    expect(chainOf(file)[0]).toBe('presets/base.json');
  });

  it.each(BUILD)('%s inherits the emit layer, not the check layer', (file) => {
    const chain = chainOf(file);
    expect(chain).toContain('presets/layers/emit.json');
    expect(chain).not.toContain('presets/layers/check.json');
  });

  it.each(CHECK)('%s inherits the check layer, not the emit layer', (file) => {
    const chain = chainOf(file);
    expect(chain).toContain('presets/layers/check.json');
    expect(chain).not.toContain('presets/layers/emit.json');
  });

  // A test preset is listed after a check/ preset. If it inherited base.json,
  // it would undo the check preset's module, lib and JSX settings.
  it.each(TEST)('%s extends only layers, never base.json', (file) => {
    const chain = chainOf(file);
    expect(chain).not.toContain('presets/base.json');
    expect(chain).toContain('presets/layers/test-files.json');
    expect(chain).not.toContain('presets/layers/emit.json');
    expect(chain).not.toContain('presets/layers/check.json');
  });

  it.each(TEST)('%s sets no file list of its own', (file) => {
    const preset = readPreset(file) as Preset & { include?: unknown };
    expect(preset.include).toBeUndefined();
  });

  it.each([...BUILD, ...CHECK])(
    '%s extends only base.json, layers or a preset in its own folder',
    (file) => {
      const parents = extendsOf(readPreset(file));
      for (const parent of parents) {
        expect(parent).toMatch(
          /^(\.\.\/base\.json|\.\.\/layers\/[\w-]+\.json|\.\/[\w-]+\.json)$/,
        );
      }
    },
  );

  it('sets express.json to the node-app.json presets', () => {
    for (const folder of ['build', 'check']) {
      const preset = readPreset(`presets/${folder}/express.json`);
      expect(preset.extends).toBe('./node-app.json');
      expect(preset.compilerOptions).toBeUndefined();
    }
  });

  it('sets noEmit in the emit and check layers', () => {
    expect(
      readPreset('presets/layers/emit.json').compilerOptions,
    ).toMatchObject({ noEmit: false });
    expect(
      readPreset('presets/layers/check.json').compilerOptions,
    ).toMatchObject({ noEmit: true, isolatedDeclarations: false });
  });

  it.each(PRESET_FILES)(
    '%s uses only well-formed ${configDir} paths',
    (file) => {
      const placeholders = readPackageFile(file).match(/\$\{[^"]*/g) ?? [];

      for (const placeholder of placeholders) {
        expect(placeholder).toMatch(/^\$\{configDir\}/);
      }
    },
  );

  it('turns on the strict options in base.json', () => {
    expect(readPreset('presets/base.json').compilerOptions).toMatchObject({
      strict: true,
      noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true,
      noImplicitReturns: true,
      noPropertyAccessFromIndexSignature: true,
      isolatedDeclarations: true,
      verbatimModuleSyntax: true,
    });
  });
});
