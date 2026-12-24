/**
 * @file Tests the VS Code templates: that they are valid, also after a project
 * uncomments the optional parts, and that they agree with each other.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import ts from 'typescript';

const FOLDER = path.join(import.meta.dirname, '..', 'assets', 'vscode');

/**
 * The fields of `extensions.json`.
 */
interface Extensions {
  readonly recommendations: readonly string[];
  readonly unwantedRecommendations: readonly string[];
}

/**
 * Removes the `//` in front of the optional settings and extensions, as the
 * README tells people to do, and keeps the comments that are text.
 *
 * @param text - The text of a template.
 * @returns The same text with every optional part turned on.
 */
function uncomment(text: string): string {
  return text.replaceAll(/^(\s*)\/\/ (?=\s*["}\]])/gm, '$1');
}

/**
 * Reads JSON with comments and trailing commas, as VS Code does.
 *
 * @param file - The name of the template.
 * @param change - Changes the text before it is read.
 * @returns The value.
 */
function read(file: string, change = (text: string): string => text): unknown {
  // A test helper: the fixed name of a template of this package.
  // nosec: AIK_ts_generic_path_traversal
  const text = change(readFileSync(path.join(FOLDER, file), 'utf8'));
  const { config, error } = ts.parseConfigFileTextToJson(file, text) as {
    config?: unknown;
    error?: ts.Diagnostic;
  };
  if (error) {
    throw new Error(
      `${file}: ${ts.flattenDiagnosticMessageText(error.messageText, '\n')}`,
    );
  }
  return config;
}

/**
 * Finds every formatter that the settings name, in any language.
 *
 * @param settings - The content of `settings.json`.
 * @returns The identifiers of the extensions.
 */
function formatters(settings: Record<string, unknown>): string[] {
  const found = new Set<string>();
  JSON.stringify(settings, (key, value: unknown) => {
    if (key === 'editor.defaultFormatter') found.add(String(value));
    return value;
  });
  return [...found];
}

// The tests below check the type of the fields that they use.
const settings = read('settings.json') as Record<string, unknown>;
const allSettings = read('settings.json', uncomment) as Record<string, unknown>;
const extensions = read('extensions.json') as Extensions;
const allExtensions = read('extensions.json', uncomment) as Extensions;

describe('vscode/extensions.json', () => {
  it.each([
    ['as it is', extensions],
    ['with every optional extension', allExtensions],
  ])('lists valid identifiers, each one once, %s', (_, lists) => {
    const all = [...lists.recommendations, ...lists.unwantedRecommendations];

    expect(all.length).toBeGreaterThan(0);
    for (const id of all) expect(id).toMatch(/^[\w-]+\.[\w-]+$/);
    // VS Code ignores the case of the identifiers.
    expect(new Set(all.map((id) => id.toLowerCase())).size).toBe(all.length);
  });

  it.each([
    'vercel.turbo',
    'vitest.explorer',
    'coderabbit.coderabbit-vscode',
    'charliermarsh.ruff',
    'rust-lang.rust-analyzer',
    'golang.go',
  ])('offers %s, but does not recommend it to every project', (id) => {
    expect(extensions.recommendations).not.toContain(id);
    expect(allExtensions.recommendations).toContain(id);
  });

  it.each([
    ['as they are', settings, extensions],
    ['with every optional part', allSettings, allExtensions],
  ])('recommends the formatters of the settings, %s', (_, values, lists) => {
    expect(lists.recommendations).toEqual(
      expect.arrayContaining(formatters(values)),
    );
  });
});

describe('vscode/settings.json', () => {
  it('formats with Prettier, with the rules of .editorconfig', () => {
    expect(settings).toMatchObject({
      'editor.defaultFormatter': 'esbenp.prettier-vscode',
      'editor.insertSpaces': true,
      'editor.tabSize': 2,
      'files.encoding': 'utf8',
      'files.eol': '\n',
      'files.insertFinalNewline': true,
      'files.trimTrailingWhitespace': true,
      'prettier.requireConfig': true,
    });
  });

  it('keeps the trailing spaces of Markdown, which break a line', () => {
    expect(settings['[markdown]']).toMatchObject({
      'files.trimTrailingWhitespace': false,
    });
  });

  it('warns about commit messages above the 100 characters of Commitlint', () => {
    expect(settings).toMatchObject({
      'git.inputValidationLength': 100,
      'git.inputValidationSubjectLength': 100,
    });
  });

  it('leaves the imports to ESLint', () => {
    expect(settings['editor.codeActionsOnSave']).toMatchObject({
      'source.fixAll.eslint': 'explicit',
      'source.organizeImports': 'never',
    });
  });

  it.each([
    ['[rust]', { 'editor.rulers': [100], 'editor.tabSize': 4 }],
    ['[python]', { 'editor.rulers': [88], 'editor.tabSize': 4 }],
    ['[go]', { 'editor.insertSpaces': false, 'editor.tabSize': 4 }],
  ])('has optional settings for %s', (language, expected) => {
    expect(settings).not.toHaveProperty([language]);
    expect(allSettings[language]).toMatchObject(expected);
  });
});
