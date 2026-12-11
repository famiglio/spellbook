/**
 * @file Creates or updates the GitHub environments of the release workflow
 * (`.github/workflows/release-packages.yml`), which a repository does not hold
 * in its files:
 *
 * - `npm` publishes to npm, and waits for the approval of the person who runs
 *   this script (CI-14, RL-15).
 * - `release` holds the GitHub App's client ID and private key, which open
 *   the version pull request.
 *
 * Both deploy only from the default branch. The script never reads or writes
 * the App's private key: it only reports whether the variable and the secret
 * are set.
 *
 * Usage, from the project root: `pnpm apply:settings:environments [--dry-run]`.
 * Needs the GitHub CLI, logged in with admin access to the repository.
 */

import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';

/**
 * The variable that holds the GitHub App's client ID.
 */
const APP_CLIENT_ID_VARIABLE = 'RELEASE_APP_CLIENT_ID';

/**
 * The secret that holds the GitHub App's private key.
 */
const APP_PRIVATE_KEY_SECRET = 'RELEASE_APP_PRIVATE_KEY';

/**
 * Runs the GitHub CLI and returns its trimmed output.
 * @param args The arguments of `gh`.
 * @param input Text written to the standard input.
 * @returns The standard output, trimmed.
 */
function gh(args: string[], input?: string): string {
  const result = spawnSync('gh', args, {
    encoding: 'utf8',
    ...(input !== undefined && { input }),
  });
  if (result.error !== undefined) {
    throw new Error(`Cannot run gh: ${result.error.message}`, {
      cause: result.error,
    });
  }
  if (result.status !== 0) {
    throw new Error(`gh ${args.join(' ')} failed: ${result.stderr.trim()}`);
  }
  return result.stdout.trim();
}

/**
 * Lets only the default branch deploy to an environment: removes every other
 * branch or tag policy, such as `*`, then adds the default branch when it is missing.
 * @param repo The repository, as `owner/name`.
 * @param environment The environment name.
 * @param branch The default branch.
 */
function limitToBranch(
  repo: string,
  environment: string,
  branch: string,
): void {
  const policiesPath = `repos/${repo}/environments/${environment}/deployment-branch-policies`;
  const policies = gh([
    'api',
    '--paginate',
    policiesPath,
    '--jq',
    '.branch_policies[] | [.id, .name, .type] | @tsv',
  ])
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => {
      const [id = '', name = '', type = ''] = line.split('\t', 3);
      return { id, name, type };
    });

  let hasBranch = false;
  for (const policy of policies) {
    if (policy.name === branch && policy.type === 'branch') {
      hasBranch = true;
      continue;
    }
    gh([
      'api',
      '--method',
      'DELETE',
      `${policiesPath}/${policy.id}`,
      '--silent',
    ]);
    console.log(
      `  Removed the ${policy.type} policy ${policy.name} from ${environment}`,
    );
  }
  if (!hasBranch) {
    gh(
      ['api', '--method', 'POST', policiesPath, '--silent', '--input', '-'],
      JSON.stringify({ name: branch, type: 'branch' }),
    );
  }
}

/**
 * Creates or updates one environment.
 * @param repo The repository, as `owner/name`.
 * @param environment The environment name.
 * @param branch The default branch.
 * @param reviewerId The user who approves each deployment, or none.
 */
function applyEnvironment(
  repo: string,
  environment: string,
  branch: string,
  reviewerId?: number,
): void {
  gh(
    [
      'api',
      '--method',
      'PUT',
      `repos/${repo}/environments/${environment}`,
      '--silent',
      '--input',
      '-',
    ],
    JSON.stringify({
      reviewers:
        reviewerId === undefined ? [] : [{ type: 'User', id: reviewerId }],
      deployment_branch_policy: {
        protected_branches: false,
        custom_branch_policies: true,
      },
    }),
  );
  limitToBranch(repo, environment, branch);
}

/**
 * Checks whether a name is listed by a GitHub API call that returns names.
 * @param args The arguments of `gh api` that list the names.
 * @param name The name to find.
 * @returns Whether the name is listed.
 */
function isListed(args: string[], name: string): boolean {
  return gh(['api', ...args])
    .split('\n')
    .includes(name);
}

/**
 * Applies the release environments, or shows them with `--dry-run`.
 * @param args The command-line arguments.
 */
export function main(args: string[] = process.argv.slice(2)): void {
  const { values } = parseArgs({
    args,
    options: { 'dry-run': { type: 'boolean', default: false } },
    strict: true,
  });
  const isDryRun = values['dry-run'];
  const prefix = isDryRun ? 'Would apply' : 'Applying';

  const repo = gh([
    'repo',
    'view',
    '--json',
    'nameWithOwner',
    '--jq',
    '.nameWithOwner',
  ]);
  const branch = gh([
    'repo',
    'view',
    '--json',
    'defaultBranchRef',
    '--jq',
    '.defaultBranchRef.name',
  ]);
  const login = gh(['api', 'user', '--jq', '.login']);
  const reviewerId = Number(gh(['api', 'user', '--jq', '.id']));

  console.log(
    `${prefix} the environment npm to ${repo}: deploys from ${branch}, approved by ${login}`,
  );
  if (!isDryRun) applyEnvironment(repo, 'npm', branch, reviewerId);

  console.log(
    `${prefix} the environment release to ${repo}: deploys from ${branch}`,
  );
  if (isDryRun) return;
  applyEnvironment(repo, 'release', branch);

  const hasClientId = isListed(
    [
      `repos/${repo}/environments/release/variables`,
      '--jq',
      '.variables[].name',
    ],
    APP_CLIENT_ID_VARIABLE,
  );
  const hasPrivateKey = isListed(
    [`repos/${repo}/environments/release/secrets`, '--jq', '.secrets[].name'],
    APP_PRIVATE_KEY_SECRET,
  );
  if (!hasClientId || !hasPrivateKey) {
    console.warn(
      `Set the GitHub App of the release environment (docs/releasing.md):\n` +
        `  gh variable set ${APP_CLIENT_ID_VARIABLE} --env release --body <client ID>\n` +
        `  gh secret set ${APP_PRIVATE_KEY_SECRET} --env release < <private key file>`,
    );
  }
  console.log('Done.');
}

try {
  main();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
