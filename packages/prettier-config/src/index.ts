/**
 * @file Primary entry point for `@famiglio/prettier-config`.
 */

export * from './configs/astro.js';
export * from './configs/multiline-arrays.js';
export * from './configs/nginx.js';
export * from './configs/recommended.js';
export { recommended as default } from './configs/recommended.js';
export * from './configs/sql.js';
export * from './configs/svelte.js';
export * from './configs/tailwind.js';
export { mergeConfigs } from './merge/merge-configs.js';
export { overrides } from './overrides.js';
export { plugins } from './plugins.js';
