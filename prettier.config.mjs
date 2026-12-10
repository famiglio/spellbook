/**
 * @file Prettier configuration for this project.
 */

import recommended, { mergeConfigs } from '@famiglio/prettier-config';

export default mergeConfigs(recommended, {
  // Add any customizations here
  overrides: [
    {
      files: [
        '**/.gitconfig',
        '**/.gitconfig-*',
        '**/*.gitconfig-*',
        '**/*.gitconfig*',
      ],
      options: {
        parser: 'ini',
      },
    },
  ],
});
