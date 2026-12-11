/**
 * @file Primary entry point for `@famiglio/prettier-config`.
 */

export * from './configs/index.js';
export { recommended as default } from './configs/recommended.js';
export { mergeConfigs } from './merge.js';
export { overrides } from './overrides.js';
export { plugins } from './plugins.js';
