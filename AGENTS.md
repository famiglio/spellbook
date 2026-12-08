<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Commands

```bash
pnpm install     # install the dependencies and the Git hooks
pnpm build       # build every package; needed once after cloning
pnpm lint+fmt:check  # check the code, the types, the spelling and the formatting
pnpm lint+fmt:fix    # fix the lint problems and format every file
pnpm test        # run the tests
pnpm changeset   # record a change that users of a package will notice
```

## Workflow

Plan every request as GitHub issues and deliver them issue by issue, on one branch and one pull request. A session can stop at any moment, so save the state on GitHub after every issue, not at the end.

| Where        | What it holds                                              |
| ------------ | ---------------------------------------------------------- |
| Issues       | The plan: one issue for each change, with its verification |
| Branch       | The commits, pushed after each issue                       |
| Pull request | The whole plan: `Closes #N` for each issue, and the checks |

An issue is closed when its change is committed and pushed. A person merges the pull request later.

### 1. Read the State

At the start of every session, before you ask questions or edit files, run:

```bash
git status --short
git branch --show-current
gh pr list --state open --json number,title,headRefName,isDraft,body
gh issue list --state open --json number,title,labels
```

Ignore issues labeled `blocked`, and issues that a tool manages, such as the Renovate dependency dashboard. Then choose the step:

- **Open issues exist:** a plan is in progress. Do not plan a new request, even if the user asks for one: tell the user that it waits until the open issues are closed. Resume the plan:

  ```bash
  gh issue view N --comments
  git switch <branch> && git pull
  git log --oneline origin/main..HEAD
  ```

  Find the branch in the draft pull request that lists the issue, and continue with the lowest-numbered open issue at step 3. Keep uncommitted changes that belong to that issue: they come from an interrupted session. Ask the user about any others. Only the user can drop an issue, by closing it or labeling it `blocked`.

- **No open issues, and a new request:** go to step 2.
- **Every issue of the plan is closed:** go to step 4.

### 2. Plan the Request

Plan the whole request before you edit any file.

1. Split the request into atomic changes: each one can be reviewed and verified on its own. Group changes only when they cannot work apart. Ask the user first if a requirement is unclear.
2. Create one issue for each change, in the order you will do them:
   - **Title:** an imperative summary, such as `Add the theme colors`.
   - **Body:** what to change, why, and how to verify it.
   - **Labels:** reuse the existing ones (`gh label list`). Never create, edit, or close labels or milestones.
3. Create a branch from an up-to-date `main`, named `<type>/<slug>` with a Conventional Commits type, such as `feat/dark-theme`. If the request depends on a pull request that is not merged yet, ask the user before you start.

### 3. Deliver Each Issue

For each open issue of the plan, from the lowest number:

1. Make only the change of that issue.
2. Run `pnpm lint+fmt:fix`, then pass `pnpm lint+fmt:check` and `pnpm test`. Add a changeset if users of a package will notice the change.
3. Commit only the files of that change, with a Conventional Commits message that Commitlint accepts, and push right away:

   ```bash
   git push -u origin HEAD
   ```

4. After the first push, open a draft pull request for the whole plan. Its title becomes the commit message on `main`, so write it in the Conventional Commits format. List every issue of the plan in the body:

   ```bash
   gh pr create --draft --title "feat: ✨ add a dark theme" --body-file pr.md
   ```

   ```markdown
   Closes #12
   Closes #13
   ```

5. Close the issue, with the commit that did it:

   ```bash
   gh issue close N --comment "Done in $(git rev-parse --short HEAD)."
   ```

If you find more work, create a new issue, and add `Closes #N` for it to the pull request. Then list the open issues of the plan, without those labeled `blocked`:

```bash
plan=$(gh pr view --json closingIssuesReferences --jq '[.closingIssuesReferences[].number]')
gh issue list --state open --limit 1000 --json number,labels \
  --jq "[.[] | select(.number as \$n | $plan | index(\$n)) | select(all(.labels[]; .name != \"blocked\")) | .number] | sort"
```

If the list is not empty, continue with its first issue. If it is empty, go to step 4.

### 4. Finish the Plan

1. Run all the checks of the project.
2. Wait for the checks on GitHub. Mark the pull request as ready only when they pass, then watch again, because marking it ready can start more checks, such as an AI review:

   ```bash
   gh pr checks --watch
   gh pr ready
   gh pr checks --watch
   ```

3. Tell the user that the pull request is ready. **Never merge it**: a person squash-merges it.
4. Only now plan the next request.
5. After the merge, update `main` and delete the local branch:

   ```bash
   git switch main && git pull
   git branch -D <branch>
   ```

At the end, no issue of the plan is open, the pull request is ready, its checks pass, and nothing is left uncommitted.

## Spelling

- Check changed files: `npx cspell --no-progress <files>`. The summary line says how many files were checked and skipped.
- Check a new identifier or text before writing it: `echo '<text>' | npx cspell --no-progress --show-suggestions stdin://<target-file>`
- Explain a word: `npx cspell trace --only-found <word>`
- Fix real misspellings. Add project vocabulary to the custom dictionary in the CSpell config (the one with `addWords: true`). For one-off words, use a `cspell:ignore` comment in that file.
- Do not correct spelling in test fixtures or snapshots, and do not add words to a dictionary just to make a check pass.
