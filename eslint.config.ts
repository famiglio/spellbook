/**
 * @file ESLint flat configuration for the spellbook monorepo.
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import famiglio from '@famiglio/eslint-plugin';

export default defineConfig([
  famiglio.configs.recommended,
  // Sample projects that tests compile; they follow each framework's own
  // conventions, such as `App.tsx`.
  globalIgnores(['packages/typescript-config/tests/fixtures/**']),
]);
