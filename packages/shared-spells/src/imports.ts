/**
 * @file Standard import groups and patterns shared across spellbook configurations.
 */

/**
 * Empty string separator indicating a blank line between import groups.
 */
export const separator = '';

/**
 * Alias for `separator` indicating a blank line between import groups.
 */
export const newline: string = separator;

/**
 * Short alias for `separator` indicating a blank line between import groups.
 */
export const nl: string = separator;

/**
 * Dotenv environment configuration packages (`@dotenvx/dotenvx`, `dotenv`).
 */
export const dotenv = ['@dotenvx/dotenvx', 'dotenv'] as const;

/**
 * Side-effect imports identifier pattern.
 */
export const sideEffects: readonly string[] = [String.raw`^\u0000`];

/**
 * Environment variable module aliases (`@env`).
 */
export const env = ['@env'] as const;

/**
 * Node.js built-in modules and `node:` prefix.
 */
export const builtinModules = [
  'assert',
  'async_hooks',
  'buffer',
  'child_process',
  'cluster',
  'console',
  'constants',
  'crypto',
  'dgram',
  'dns',
  'domain',
  'events',
  'fs',
  'http',
  'https',
  'http2',
  'inspector',
  'module',
  'net',
  'os',
  'path',
  'perf_hooks',
  'process',
  'punycode',
  'querystring',
  'readline',
  'repl',
  'stream',
  'string_decoder',
  'test',
  'timers',
  'tls',
  'trace_events',
  'tty',
  'url',
  'util',
  'v8',
  'vm',
  'wasi',
  'worker_threads',
  'zlib',
  'node:',
] as const;

/**
 * Server and backend application frameworks.
 */
export const backendFrameworks = [
  '@fastify',
  '@hapi/hapi',
  '@koa/koa',
  '@nestjs',
  'express',
  'fastify',
  'hapi',
  'koa',
  'loopback',
  'nest',
  'sails',
] as const;

/**
 * Express, Koa, and Fastify backend middleware and logging libraries.
 */
export const backendMiddlewares = [
  'body-parser',
  'connect-redis',
  'cookie-parser',
  'cors',
  'express-rate-limit',
  'express-session',
  'helmet',
  'morgan',
  'passport',
  'pino-',
  'redis',
  'winston',
] as const;

/**
 * Core frontend UI frameworks (React, Vue, Svelte, Angular, Solid).
 */
export const uiFrameworks = [
  '@angular',
  'react',
  'solid-js',
  'svelte',
  'vue',
] as const;

/**
 * React ecosystem packages including router, helmet, and internationalization.
 */
export const reactPackages = [
  '@tanstack/router',
  'react-dom',
  'react-helmet',
  'react-intl',
  'react-router',
  'react-router-dom',
] as const;

/**
 * Fullstack meta-frameworks (Next.js, Remix, SvelteKit, Nuxt, Gatsby).
 */
export const fullstackFrameworks = [
  '@nuxt/kit',
  '@remix-run',
  '@sveltejs/kit',
  'gatsby',
  'next',
] as const;

/**
 * React Native, Expo, and mobile application navigation libraries.
 */
export const reactNativeExpo: readonly string[] = [
  '@expo',
  String.raw`^@expo\/`,
  '@react-native',
  'expo',
  'expo-',
  'react-native',
  'react-navigation',
];

/**
 * Client-side state management libraries (Redux, Zustand, MobX, Jotai, Recoil, Valtio).
 */
export const stateManagement = [
  '@reduxjs/toolkit',
  'jotai',
  'mobx',
  'recoil',
  'redux',
  'valtio',
  'zustand',
] as const;

/**
 * Data fetching, API clients, and GraphQL libraries (React Query, SWR, Axios, Apollo).
 */
export const dataFetching = [
  '@apollo/client',
  '@tanstack/react-query',
  'axios',
  'graphql',
  'swr',
] as const;

/**
 * UI component and design system libraries (MUI, Radix, Tailwind, Shadcn, Chakra).
 */
export const uiLibraries = [
  '@chakra-ui',
  '@headlessui/react',
  '@lottiefiles',
  '@material-ui',
  '@mui',
  '@nextui-org/react',
  '@radix-ui',
  '@pittorica/pitto',
  'radix-ui',
  'antd',
  'framer-motion',
  'native-base',
  'react-native-paper',
  'shadcn-ui',
  'tailwindcss',
] as const;

/**
 * CSS-in-JS, styling utilities, class merging, and animation libraries.
 */
export const cssInJs = [
  '@emotion',
  'class-variance-authority',
  'clsx',
  'lucide-react',
  'styled-components',
  'tailwind-merge',
  'twin.macro',
  'tw-animate-css',
] as const;

/**
 * Icon sets and component icon packages (Lucide, FontAwesome, React Icons, Tabler).
 */
export const icons: readonly string[] = [
  String.raw`^@expo\/vector-icons`,
  '@fortawesome',
  '@tabler/icons-react',
  'lucide',
  'react-feather',
  'react-icons',
  'react-native-feather',
  'react-native-vector-icons',
];

/**
 * Unit, integration, and end-to-end testing frameworks (Vitest, Jest, Playwright, Cypress, Testing Library).
 */
export const testing = [
  '@testing-library',
  'cypress',
  'jest',
  'playwright',
  'vitest',
] as const;

/**
 * Third-party dependencies matching tokens and general npm module patterns.
 */
export const thirdParty: readonly string[] = [
  '<THIRD_PARTY_MODULES>',
  '^[a-z]',
  String.raw`^@\w`,
];

/**
 * Monorepo workspace package scope prefixes.
 */
export const monorepo = [
  '@org/',
  '^@my-org/',
  '^@workspace/',
  '^@repo/',
  '^@sbx/',
] as const;

/**
 * Application internal path aliases (`@/`, `~/`, `#/`).
 */
export const internalAliases = ['@/', '~/', '#/'] as const;

/**
 * Static media and font asset file patterns (video, audio, images, fonts, lottie).
 */
export const assets: readonly string[] = [
  String.raw`^.+\.(avi|mkv|mov|mp4|webm)$`,
  String.raw`^.+\.(mp3|ogg|wav|weba)$`,
  String.raw`^.+\.(gif|jpe?g|png|svg|webp)$`,
  String.raw`^.+\.lottie$`,
  String.raw`^.+\.(eot|otf|ttf|woff|woff2)$`,
];

/**
 * JSON file patterns.
 */
export const json: readonly string[] = [String.raw`^.+\.json$`];

/**
 * Stylesheet and preprocessor file patterns (`.css`, `.scss`, `.less`).
 */
export const styles: readonly string[] = [
  String.raw`^.+\.less$`,
  String.raw`^.+\.s?css$`,
];

/**
 * Relative file path patterns (`../`, `./`).
 */
export const relative: readonly string[] = ['../', './', String.raw`^\.?\.\/`];

/**
 * Type of the unified `imports` dictionary.
 */
export interface ImportsDictionary {
  /**
   * Static media and font asset file patterns.
   */
  readonly assets: typeof assets;
  /**
   * Server and backend application frameworks.
   */
  readonly backendFrameworks: typeof backendFrameworks;
  /**
   * Express, Koa, and Fastify backend middleware and logging libraries.
   */
  readonly backendMiddlewares: typeof backendMiddlewares;
  /**
   * Node.js built-in modules and `node:` prefix.
   */
  readonly builtinModules: typeof builtinModules;
  /**
   * CSS-in-JS, styling utilities, class merging, and animation libraries.
   */
  readonly cssInJs: typeof cssInJs;
  /**
   * Data fetching, API clients, and GraphQL libraries.
   */
  readonly dataFetching: typeof dataFetching;
  /**
   * Dotenv environment configuration packages.
   */
  readonly dotenv: typeof dotenv;
  /**
   * Environment variable module aliases (`@env`).
   */
  readonly env: typeof env;
  /**
   * Fullstack meta-frameworks (Next.js, Remix, SvelteKit, Nuxt, Gatsby).
   */
  readonly fullstackFrameworks: typeof fullstackFrameworks;
  /**
   * Icon sets and component icon packages.
   */
  readonly icons: typeof icons;
  /**
   * Application internal path aliases (`@/`, `~/`, `#/`).
   */
  readonly internalAliases: typeof internalAliases;
  /**
   * JSON file patterns.
   */
  readonly json: typeof json;
  /**
   * Monorepo workspace package scope prefixes.
   */
  readonly monorepo: typeof monorepo;
  /**
   * Alias for `separator`: a blank line between import groups.
   */
  readonly newline: typeof newline;
  /**
   * Short alias for `separator`: a blank line between import groups.
   */
  readonly nl: typeof nl;
  /**
   * React Native, Expo, and mobile application navigation libraries.
   */
  readonly reactNativeExpo: typeof reactNativeExpo;
  /**
   * React ecosystem packages including router, helmet, and internationalization.
   */
  readonly reactPackages: typeof reactPackages;
  /**
   * Relative file path patterns (`../`, `./`).
   */
  readonly relative: typeof relative;
  /**
   * Empty string separator: a blank line between import groups.
   */
  readonly separator: typeof separator;
  /**
   * Side-effect imports identifier pattern.
   */
  readonly sideEffects: typeof sideEffects;
  /**
   * Client-side state management libraries.
   */
  readonly stateManagement: typeof stateManagement;
  /**
   * Stylesheet and preprocessor file patterns (`.css`, `.scss`, `.less`).
   */
  readonly styles: typeof styles;
  /**
   * Unit, integration, and end-to-end testing frameworks.
   */
  readonly testing: typeof testing;
  /**
   * Third-party dependencies matching general npm module patterns.
   */
  readonly thirdParty: typeof thirdParty;
  /**
   * Core frontend UI frameworks (React, Vue, Svelte, Angular, Solid).
   */
  readonly uiFrameworks: typeof uiFrameworks;
  /**
   * UI component and design system libraries.
   */
  readonly uiLibraries: typeof uiLibraries;
}

/**
 * Dictionary of all import groups and patterns.
 */
export const imports: ImportsDictionary = {
  assets: assets,
  backendFrameworks: backendFrameworks,
  backendMiddlewares: backendMiddlewares,
  builtinModules: builtinModules,
  cssInJs: cssInJs,
  dataFetching: dataFetching,
  dotenv: dotenv,
  env: env,
  fullstackFrameworks: fullstackFrameworks,
  icons: icons,
  internalAliases: internalAliases,
  json: json,
  monorepo: monorepo,
  newline: newline,
  nl: nl,
  reactNativeExpo: reactNativeExpo,
  reactPackages: reactPackages,
  relative: relative,
  separator: separator,
  sideEffects: sideEffects,
  stateManagement: stateManagement,
  styles: styles,
  testing: testing,
  thirdParty: thirdParty,
  uiFrameworks: uiFrameworks,
  uiLibraries: uiLibraries,
};

/**
 * Valid keys in the `imports` dictionary.
 */
export type ImportGroupKey = keyof ImportsDictionary;
