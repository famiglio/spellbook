# @famiglio/git-config

Reference Git files: settings, aliases, attributes and ignore patterns, with sensible defaults for every platform.

> [!CAUTION]
> These files are a reference, not a configuration to install. Git settings belong to you: read a file first, and copy by hand only the parts that you want. Nothing in this package changes your Git configuration, and no script or AI agent should do it for you. The files have no dot in their names, so Git does not use them by mistake.

## Files

| File                                            | What it has                                                    | Where you can copy it              |
| ----------------------------------------------- | -------------------------------------------------------------- | ---------------------------------- |
| [gitconfig](./assets/gitconfig)                 | Settings and aliases for every system                          | `~/.gitconfig`                     |
| [gitconfig-linux](./assets/gitconfig-linux)     | Editor and credential cache for Linux                          | `~/.gitconfig`, before `gitconfig` |
| [gitconfig-macos](./assets/gitconfig-macos)     | VS Code and Keychain for macOS                                 | `~/.gitconfig`, before `gitconfig` |
| [gitconfig-windows](./assets/gitconfig-windows) | VS Code, Git Credential Manager and symbolic links for Windows | `~/.gitconfig`, before `gitconfig` |
| [gitattributes](./assets/gitattributes)         | Line endings, diffs for each language, and binary files        | `.gitattributes`, in your project  |
| [gitignore](./assets/gitignore)                 | Files to ignore of systems, editors, tools, secrets and builds | `.gitignore`, in your project      |

You can read them on GitHub with the links above, or install the package to have them in `node_modules/@famiglio/git-config/assets/`:

```bash
pnpm add -D @famiglio/git-config
```

## Usage

Do each part by hand, and only the ones that you need.

### Ignore Files in a Project

1. Read [gitignore](./assets/gitignore). It ignores common names such as `build/`, `out/`, `logs/` and `*.crt`: remove the lines for files that your project keeps in Git.
2. If your project has no `.gitignore`, copy the file to its root and rename it `.gitignore`. If it has one, add only the lines that are missing.
3. Run `git status`, and check that no file that you need is missing.

Git keeps the files that it already tracks, also when a new line ignores them.

### Set the Line Endings of a Project

1. Read [gitattributes](./assets/gitattributes).
2. If your project has no `.gitattributes`, copy the file to its root and rename it `.gitattributes`. If it has one, add only the lines that are missing.
3. If the project has files with CRLF, Git changes them to LF the next time that you commit them. To change them all at once, run `git add --renormalize .` and commit the result alone.

### Change Your Git Settings

These settings change how Git works in all your repositories. Read [Configuration Details](#configuration-details) first: for example, `pull.rebase` makes `git pull` rebase your commits, and `core.filemode=false` makes Git ignore changes of the executable bit.

1. See what you have now, and make a copy of your file:

   ```bash
   git config --global --list --show-origin
   cp ~/.gitconfig ~/.gitconfig.backup
   ```

2. Open `~/.gitconfig` in your editor. On Windows, it is `C:\Users\<your name>\.gitconfig`.
3. Copy the parts that you want of the file for your system: [gitconfig-linux](./assets/gitconfig-linux), [gitconfig-macos](./assets/gitconfig-macos) or [gitconfig-windows](./assets/gitconfig-windows). If you already have a `credential.helper`, keep yours.
4. Copy the parts that you want of [gitconfig](./assets/gitconfig) after them. When a setting is there twice, Git uses the last one.
5. Keep your `user.name` and `user.email`. With `useConfigOnly`, Git refuses to commit without them. They can also be in `~/.gitconfig.local`, which the end of `gitconfig` loads.
6. Check the result:

   ```bash
   git config --global --list --show-origin
   ```

To use the settings in only one repository, copy them to its `.git/config` instead. Git does not share that file, so other people do not get them.

## Move from Version 7

Version 8 removes the dot from the names of the files, and you copy them instead of linking to them. The exports, such as `@famiglio/git-config/gitconfig`, keep their names, but the paths in `node_modules` change.

> [!WARNING]
> Git skips an `include.path` that does not exist, without an error: after the update, the settings that you included from the package stop working.

1. Before the update, see if your Git configuration points to the package, in the project and in your user:

   ```bash
   git config --show-origin --get-regexp '.*' '@famiglio/git-config/'
   ```

2. Copy the settings that you want to keep, as [Change Your Git Settings](#change-your-git-settings) says.
3. Remove each setting that the first command shows. For an include of the project:

   ```bash
   git config --local --unset-all include.path '@famiglio/git-config/'
   ```

   For the global setup of version 7. A command that finds nothing to remove changes nothing:

   ```bash
   git config --global --unset-all include.path '@famiglio/git-config/'
   git config --global --unset core.attributesFile '@famiglio/git-config/'
   git config --global --unset core.excludesFile '@famiglio/git-config/'
   ```

4. Remove the `git config` command from the `prepare` script of `package.json`, if you added it. It would add the old include again.
5. Change the scripts that copy a file of the package: `assets/.gitattributes` is now `assets/gitattributes`.

## Configuration Details

### Main Configuration (`gitconfig`)

**User Settings**

- `useConfigOnly = true` — Forces explicit `user.name` and `user.email` configuration (prevents Git from guessing)

**Initialization**

- `init.defaultBranch = main` — Sets default branch name for new repositories

**Core Settings**

- `core.autocrlf = input` — Converts CRLF to LF on commit, keeps LF on checkout
- `core.safecrlf = warn` — Warns on mixed line endings
- `core.filemode = false` — Ignores executable bit changes across filesystems
- `core.quotepath = false` — Displays non-ASCII characters without escaping

> `gitconfig` does not set `core.excludesFile`. To ignore files in a project, copy `gitignore` instead.

**Pull & Fetch**

- `pull.rebase = true` — Rebases local commits on top of fetched changes
- `fetch.prune = true` — Removes stale remote-tracking branches
- `fetch.pruneTags = false` _(disabled by default; commented out in the file)_ — Removes stale local tags when opted in (set `git config --local fetch.pruneTags true` or uncomment it)

**Push**

- `push.autoSetupRemote = true` — Sets upstream tracking on first push
- `push.default = simple` — Pushes only current branch to its upstream

**Rebase**

- `rebase.autoSquash = true` — Auto-reorders fixup!/squash! commits
- `rebase.autoStash = true` — Auto-stashes before rebase

**Merge & Diff**

- `merge.conflictstyle = zdiff3` — Includes common ancestor in conflict markers
- `diff.algorithm = histogram` — Cleaner diffs
- `diff.colorMoved = default` — Highlights moved lines

**Rerere**

- `rerere.enabled = true` — Records and reuses conflict resolutions

**Status**

- `status.showUntrackedFiles = all` — Shows individual untracked files in new directories

**Aliases**

| Alias     | Command                    | Description                            |
| --------- | -------------------------- | -------------------------------------- |
| `st`      | `status -sb`               | Compact status with branch tracking    |
| `co`      | `checkout`                 | Shorthand checkout                     |
| `sw`      | `switch`                   | Shorthand switch                       |
| `br`      | `branch -vv`               | Branches with upstream and last commit |
| `cm`      | `commit -m`                | Commit with inline message             |
| `amend`   | `commit --amend --no-edit` | Amend without changing message         |
| `unstage` | `reset HEAD --`            | Unstage files                          |
| `last`    | `log -1 HEAD --stat`       | Latest commit with stats               |
| `lg`      | `log --graph --pretty=...` | Colorized commit graph                 |

**Platform Files** (`gitconfig` does not include them: copy the one for your system)

- Linux → `gitconfig-linux`
- macOS → `gitconfig-macos`
- Windows → `gitconfig-windows`

**Local Overrides**

- `~/.gitconfig.local` — For user.name, user.email, signing keys (untracked)

### Linux (`gitconfig-linux`)

- Editor: `nano`
- Credentials: `cache --timeout=3600` (1-hour in-memory cache)

### macOS (`gitconfig-macos`)

- Editor: `code --wait` (VS Code)
- Credentials: `osxkeychain` (native Keychain)

### Windows (`gitconfig-windows`)

- Editor: `code --wait` (VS Code)
- `core.fscache = true` — Filesystem caching for large repos
- `core.symlinks = true` — Native symbolic links support
- Credentials: `manager` (Git Credential Manager)

### Git Attributes (`gitattributes`)

- **Default**: `text=auto eol=lf` — Normalizes to LF on all platforms
- **Windows scripts**: `*.bat`, `*.cmd` → CRLF
- **Language-aware diffs**: Python, Markdown, CSS, HTML, Bash
- **SVG**: Text (diffable XML)
- **Binary files**: Images, fonts, documents, audio/video, archives
- **Lock files**: Marked `linguist-generated=true` for GitHub stats

### Ignore Patterns (`gitignore`)

Comprehensive patterns covering:

- macOS system files (.DS_Store, .AppleDouble, etc.)
- Windows/WSL (Thumbs.db, Zone.Identifier, shortcuts)
- Linux (backup files, .fuse_hidden, .Trash)
- Editors: VS Code, JetBrains, Vim/Neovim
- Dependencies: node_modules, pnpm, yarn, .pnp
- Environment & secrets: .env*, keys, certificates
- Build outputs: dist, build, .next, .turbo, .vercel, etc.
- Testing: coverage, playwright-report, test-results
- Logs, runtime data, temporary files

## Related Standards

`gitattributes` follows the rule [`same-line-endings`](https://github.com/famiglio/spellbook/tree/main/docs/standards/repository.md#same-line-endings) of the repository standard, and `gitignore` the rule [`complete-gitignore`](https://github.com/famiglio/spellbook/tree/main/docs/standards/repository.md#complete-gitignore). Lock files stay in Git, as [`committed-lock-file`](https://github.com/famiglio/spellbook/tree/main/docs/standards/dependencies.md#committed-lock-file) says.

## License

[MIT](./LICENSE)
