/**
 * @file Prettier configuration for this project.
 * @see {@link https://prettier.io/docs/configuration | Prettier config documentation}
 */

import spellbook, {
  mergeConfigs,
  overrides,
  // plugins,
} from '@famiglio/prettier-config';

/**
 * @type {import('prettier').Config}
 */
export default mergeConfigs(spellbook, {
  // plugins: [plugins.astro],
  overrides: [
    {
      ...overrides.jsonc,
      files: [
        ...overrides.jsonc.files,
        'packages/vscode-config/settings.json',
        'packages/vscode-config/extensions.json',
        'skills/spellbook-vscode-config/assets/*.json',
        'packages/ide-config/vscode/*.json',
        'skills/spellbook-ide-config/assets/vscode/*.json',
      ],
      options: {
        ...overrides.jsonc.options,
        parser: 'jsonc',
        trailingComma: 'all',
      },
    },
  ],
});
