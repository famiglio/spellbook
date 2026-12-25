/**
 * @file What the package knows about a workspace.
 */

/**
 * Package managers supported by {@link discoverWorkspaceScopes}.
 */
export type WorkspacePackageManager = 'pnpm' | 'yarn' | 'npm' | 'bun';

/**
 * Options accepted by {@link discoverWorkspaceScopes}.
 */
export interface DiscoverWorkspaceScopesOptions {
  /**
   * Directory inside the workspace to start from. Defaults to `process.cwd()`.
   */
  readonly cwd?: string;
  /**
   * Package manager to use. Detected from `packageManager` or lock files
   * when omitted.
   */
  readonly packageManager?: WorkspacePackageManager;
}

/**
 * Package defined in the workspace.
 */
export interface WorkspacePackage {
  /**
   * Package name, from its `package.json`.
   */
  readonly name: string;
  /**
   * Absolute path of the package directory.
   */
  readonly dir: string;
  /**
   * Whether this is the workspace root package.
   */
  readonly isRoot: boolean;
}
