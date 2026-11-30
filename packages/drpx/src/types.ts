/**
 * @file src/types.ts
 * Type definitions and interfaces for drpx.
 */

export type BumpType = 'patch' | 'minor' | 'major' | 'prerelease';

export type EngineType =
  | 'auto'
  | 'changeset'
  | 'release-it'
  | 'semantic-release'
  | 'lerna'
  | 'bumpp'
  | 'standard-version'
  | 'np'
  | 'internal';

export type AccessType = 'public' | 'restricted';

export interface DrpxConfig {
  $schema?: string | undefined;
  conventionalCommits?: boolean | undefined;
  registry?: string | undefined;
  publishToJsr?: boolean | undefined;
  engine?: EngineType | undefined;
  dryRun?: boolean | undefined;
  skipBuild?: boolean | undefined;
  skipGit?: boolean | undefined;
  skipPublish?: boolean | undefined;
  allowDirty?: boolean | undefined;
  provenance?: boolean | undefined;
  stage?: boolean | undefined;
  forceBump?: boolean | undefined;
  summary?: string | undefined;
}

export interface CliOptions {
  bump: BumpType;
  isExplicitBump: boolean;
  conventionalCommits?: boolean | undefined;
  dryRun: boolean;
  registry?: string | undefined;
  publishToJsr: boolean;
  tag: string;
  access: AccessType;
  otp?: string | undefined;
  stage: boolean;
  skipBuild: boolean;
  skipGit: boolean;
  skipPublish: boolean;
  allowDirty: boolean;
  engine: EngineType;
  summary?: string | undefined;
  provenance: boolean;
  isForceBump: boolean;
  configPath?: string | undefined;
  help?: boolean | undefined;
  version?: boolean | undefined;
  init?: boolean | undefined;
  force?: boolean | undefined;
}

export interface SemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease: Array<string | number>;
}

export interface WorkspacePackage {
  name: string;
  version: string;
  directory: string;
  relativeDir: string;
  private: boolean;
  publishConfig: Record<string, unknown> & { access?: string };
  isPublishable: boolean;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  peerDependencies?: Record<string, string> | undefined;
  scripts: Record<string, string>;
}

export interface NpmRegistryInfo {
  exists: boolean;
  isUnpublished: boolean;
  latestVersion?: string | undefined;
  maintainers: string[];
}

export interface JsrRegistryInfo {
  exists: boolean;
  latestVersion?: string | undefined;
}

export interface VersionBump {
  name: string;
  oldVersion: string;
  newVersion: string;
  bumped: boolean;
}

export interface PublishResult {
  name: string;
  version: string;
  success: boolean;
  reason?: string | undefined;
  staged?: boolean | undefined;
  approved?: boolean | undefined;
  stageId?: string | undefined;
  registry?: string | undefined;
}

export interface TargetVersionResult {
  targetVersion: string;
  bumpNeeded: boolean;
  reason: string;
}

export interface GitEnvironmentInfo {
  currentBranch: string;
  remoteUrl: string;
}

export interface ConventionalCommit {
  hash: string;
  type: string;
  scope?: string | undefined;
  isBreaking: boolean;
  isConventional: boolean;
  subject: string;
  body: string;
  rawSubject: string;
}

export interface BumpDetectionResult {
  bump: BumpType;
  reason: string;
  commits: ConventionalCommit[];
  isConventionalHistory: boolean;
}
