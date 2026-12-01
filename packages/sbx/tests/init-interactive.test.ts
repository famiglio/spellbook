/**
 * @file Tests for the interactive installer of `spellbookx init`.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import {
  INTERACTIVE_TOOLS,
  type Prompter,
  runInteractive,
  shouldPromptInit,
  TOOL_NAMES,
  toolsThatNeedInstall,
} from '../src/index.js';
import { createContext, createProject, removeProjects } from './helpers.js';

/**
 * The answer that means that the user cancelled.
 */
const CANCEL = Symbol('cancel');

/**
 * A pnpm project.
 */
const PROJECT = {
  'package.json': { name: 'demo', packageManager: 'pnpm@10' },
};

/**
 * The answers of a fake prompter.
 */
interface Answers {
  tools?: string[] | symbol;
  install?: boolean | symbol;
  force?: boolean | symbol;
}

/**
 * Creates a prompter that gives fixed answers and records the questions.
 * @param answers - The answers to give.
 * @returns The prompter, and the questions and messages it received.
 */
function createPrompter(answers: Answers = {}) {
  const asked: string[] = [];
  const messages: string[] = [];
  let toolOptions: string[] = [];
  let initialTools: string[] = [];

  const prompter: Prompter = {
    intro: (title) => {
      messages.push(title);
    },
    outro: (message) => {
      messages.push(message);
    },
    cancel: (message) => {
      messages.push(message);
    },
    isCancel: (value): value is symbol => value === CANCEL,
    multiselect: ({ options, initialValues }) => {
      asked.push('tools');
      toolOptions = options.map(({ value }) => value);
      initialTools = initialValues;
      return Promise.resolve(answers.tools ?? ['eslint']);
    },
    confirm: ({ message }) => {
      const key = message.startsWith('Install') ? 'install' : 'force';
      asked.push(key);
      return Promise.resolve(answers[key] ?? key === 'install');
    },
  };

  return {
    prompter,
    asked,
    messages,
    toolOptions: () => toolOptions,
    initialTools: () => initialTools,
  };
}

afterEach(removeProjects);

describe('shouldPromptInit', () => {
  const interactive = { ...createContext(), isInteractive: true };

  it('prompts without tools in a terminal', () => {
    expect(shouldPromptInit([], interactive)).toBe(true);
    expect(shouldPromptInit(['--force'], interactive)).toBe(true);
  });

  it('does not prompt with tools, with --help or outside a terminal', () => {
    expect(shouldPromptInit(['--auto'], interactive)).toBe(false);
    expect(shouldPromptInit(['eslint'], interactive)).toBe(false);
    expect(shouldPromptInit(['--help'], interactive)).toBe(false);
    expect(shouldPromptInit([], createContext())).toBe(false);
  });

  it('leaves invalid options to init', () => {
    expect(shouldPromptInit(['--nope'], interactive)).toBe(false);
  });
});

describe('toolsThatNeedInstall', () => {
  it('lists the tools that copy files from their packages', () => {
    expect(toolsThatNeedInstall([...INTERACTIVE_TOOLS])).toEqual([
      'editorconfig',
      'prettier',
      'vscode',
    ]);
    expect(toolsThatNeedInstall(['eslint', 'cspell'])).toEqual([]);
  });
});

describe('spellbookx init (interactive)', () => {
  it('offers every tool once, all selected', async () => {
    const root = createProject(PROJECT);
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter();

    expect(await runInteractive(['init'], context, fake.prompter)).toBe(0);
    expect(fake.toolOptions()).toEqual([...INTERACTIVE_TOOLS]);
    expect(fake.initialTools()).toEqual([...INTERACTIVE_TOOLS]);
    expect(INTERACTIVE_TOOLS).toEqual(
      TOOL_NAMES.filter((name) => name !== 'cz'),
    );
  });

  it('sets up the chosen tools and installs their packages', async () => {
    const root = createProject(PROJECT);
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter({ tools: ['eslint', 'cspell'] });

    expect(await runInteractive(['init'], context, fake.prompter)).toBe(0);
    expect(fake.asked).toEqual(['tools', 'install', 'force']);
    expect(context.calls[0]?.args).toEqual([
      'add',
      '-D',
      '@famiglio/eslint-plugin',
      'eslint',
      'typescript',
      '@famiglio/cspell-config',
      'cspell',
    ]);
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(true);
    expect(existsSync(path.join(root, '.config/cspell.yaml'))).toBe(true);
    expect(fake.messages).toContain('Running spellbookx init eslint cspell');
  });

  it('skips the install and overwrites files when asked to', async () => {
    const root = createProject({ ...PROJECT, 'eslint.config.mjs': 'mine' });
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter({ install: false, force: true });

    expect(await runInteractive(['init'], context, fake.prompter)).toBe(0);
    expect(context.calls).toEqual([]);
    expect(context.out()).toContain('Overwrote eslint.config.mjs');
    expect(fake.messages).toContain(
      'Running spellbookx init eslint --skip-install --force',
    );
  });

  it('does not ask again for the options of the command line', async () => {
    const root = createProject(PROJECT);
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter();

    expect(
      await runInteractive(
        ['init', '--skip-install', '--force'],
        context,
        fake.prompter,
      ),
    ).toBe(0);
    expect(fake.asked).toEqual(['tools']);
    expect(context.calls).toEqual([]);
  });

  it('passes --dry-run on to init', async () => {
    const root = createProject(PROJECT);
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter();

    expect(
      await runInteractive(['init', '--dry-run'], context, fake.prompter),
    ).toBe(0);
    expect(fake.messages).toContain('Running spellbookx init eslint --dry-run');
    expect(context.calls).toEqual([]);
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(false);
  });

  it.each(['tools', 'install', 'force'] as const)(
    'changes nothing when the user cancels the %s question',
    async (question) => {
      const root = createProject(PROJECT);
      const context = { ...createContext(root), isInteractive: true };
      const fake = createPrompter({ [question]: CANCEL });

      expect(await runInteractive(['init'], context, fake.prompter)).toBe(1);
      expect(context.calls).toEqual([]);
      expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(false);
      expect(fake.messages).toContain('Nothing was changed.');
    },
  );

  it('runs init without questions when tools are named', async () => {
    const root = createProject(PROJECT);
    const context = { ...createContext(root), isInteractive: true };
    const fake = createPrompter();

    expect(
      await runInteractive(['init', 'eslint'], context, fake.prompter),
    ).toBe(0);
    expect(fake.asked).toEqual([]);
    expect(existsSync(path.join(root, 'eslint.config.mjs'))).toBe(true);
  });

  it('fails outside a terminal when no tool is named', async () => {
    const root = createProject(PROJECT);
    const context = createContext(root);
    const fake = createPrompter();

    expect(await runInteractive(['init'], context, fake.prompter)).toBe(1);
    expect(fake.asked).toEqual([]);
    expect(context.err()).toContain(
      'name at least one tool, pass --auto, or run it in a terminal to choose them',
    );
  });
});
