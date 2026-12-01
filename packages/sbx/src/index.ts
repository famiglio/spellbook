/**
 * @file Main entry point for `@famiglio/sbx`.
 * Exports the functions that the commands call, so that they can be run from
 * code and tested.
 */

export {
  chooseAutoTools,
  DISTINCT_TOOLS,
  isGitRepository,
  type SkippedTool,
} from './auto.js';
export {
  BANNER_COLORS,
  BANNER_NARROW,
  BANNER_WIDE,
  formatBanner,
  TAGLINE,
} from './banner.js';
export { init, INIT_HELP_TEXT } from './commands/init.js';
export {
  initInteractive,
  INTERACTIVE_TOOLS,
  type Prompter,
  type PromptOption,
  shouldPromptInit,
  toolsThatNeedInstall,
} from './commands/init-interactive.js';
export type { Context, Exec } from './context.js';
export {
  chalkFor,
  ignoreClosedPipe,
  processContext,
  spawnExec,
} from './context.js';
export type { LefthookOptions } from './lefthook.js';
export {
  buildLefthookConfig,
  buildSpellingHook,
  mergeLefthook,
  renameLegacyJobs,
} from './lefthook.js';
export { mergeEditorconfig } from './merge/editorconfig.js';
export { mergeJson } from './merge/json.js';
export { createLinesMerge } from './merge/lines.js';
export type { Merge, MergeOptions } from './merge/types.js';
export { mergeYaml } from './merge/yaml.js';
export type { MessageKind, MessageStyle } from './output.js';
export { formatHelp, formatMessage, MESSAGE_STYLES } from './output.js';
export type { Command } from './package-manager.js';
export {
  getExecCommand,
  getInstallCommand,
  getPackageManager,
  getRunCommand,
  LOCK_FILES,
} from './package-manager.js';
export type { PnpmListSettings, PnpmSettings } from './pnpm-workspace.js';
export {
  combinePnpmSettings,
  findPnpmWorkspace,
  mergePnpmSettings,
  PNPM_WORKSPACE_FILE,
} from './pnpm-workspace.js';
export {
  COMMAND_ALIAS,
  COMMAND_NAME,
  getVersion,
  hasBanner,
  HELP_TEXT,
  printBanner,
  run,
  runInteractive,
} from './run.js';
export type {
  GenerateOptions,
  Tool,
  ToolFile,
  ToolFileSource,
  ToolName,
} from './tools.js';
export { isToolName, TOOL_NAMES, TOOLS } from './tools.js';
