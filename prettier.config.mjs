/**
 * @file Prettier configuration for this project.
 * @see {@link https://prettier.io/docs/configuration | Prettier config documentation}
 */

import spellbook, { mergeConfigs, overrides } from '@famiglio/prettier-config';

/**
 * @type {import('prettier').Config}
 */
export default mergeConfigs(spellbook, {
  overrides: [
    {
      ...overrides.jsonc,
      files: [
        ...overrides.jsonc.files,
        'packages/ide-config/assets/vscode/*.json',
      ],
      options: {
        ...overrides.jsonc.options,
        parser: 'jsonc',
        trailingComma: 'all',
      },
    },
  ],
});
