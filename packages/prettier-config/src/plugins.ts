/**
 * @file Prettier plugins that the configurations use, and the recommended ones.
 */

/**
 * Map of friendly plugin identifiers to their npm package names.
 */
export const plugins = {
  astro: 'prettier-plugin-astro',
  ini: 'prettier-plugin-ini',
  multilineArrays: 'prettier-plugin-multiline-arrays',
  'multiline-arrays': 'prettier-plugin-multiline-arrays',
  nginx: 'prettier-plugin-nginx',
  packageJson: 'prettier-plugin-packagejson',
  'package-json': 'prettier-plugin-packagejson',
  properties: 'prettier-plugin-properties',
  sh: 'prettier-plugin-sh',
  sql: 'prettier-plugin-sql',
  svelte: 'prettier-plugin-svelte',
  tailwind: 'prettier-plugin-tailwindcss',
  tailwindcss: 'prettier-plugin-tailwindcss',
  toml: 'prettier-plugin-toml',
  xml: '@prettier/plugin-xml',
} as const;

/**
 * Valid plugin identifier keys.
 */
export type PluginKey = keyof typeof plugins;

/**
 * Supported Prettier plugin package names.
 */
export type PluginValue = (typeof plugins)[PluginKey];

/**
 * Universal Prettier plugins suitable for a standard recommended preset. Each
 * one formats only its own file types and needs no options.
 */
export const recommendedPlugins: readonly PluginValue[] = [
  plugins.ini,
  plugins.packageJson,
  plugins.properties,
  plugins.sh,
  plugins.toml,
  plugins.xml,
];
