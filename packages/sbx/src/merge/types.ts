/**
 * @file Shared types of the configuration file mergers.
 */

/**
 * Options of a merge.
 */
export interface MergeOptions {
  /**
   * When `true`, the incoming value replaces a different existing value.
   * When `false`, the existing value is kept.
   */
  force: boolean;
}

/**
 * Merges the content of an incoming configuration file into an existing one.
 * @param existing - The content of the file that the project already has.
 * @param incoming - The content of the file from the package.
 * @param options - How to resolve conflicts.
 * @returns The merged content. It is equal to `existing` when nothing had to
 * change.
 */
export type Merge = (
  existing: string,
  incoming: string,
  options: MergeOptions,
) => string;
