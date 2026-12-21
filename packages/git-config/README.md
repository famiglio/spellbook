# @famiglio/git-config

A shareable Git configuration with settings, aliases, attributes and ignore patterns, providing sensible defaults for cross-platform development.

## Installation

```bash
pnpm add @famiglio/git-config
```

## Files

| File                                       | Description                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| [.gitconfig](./.gitconfig)                 | Main Git configuration with aliases, sensible defaults, and platform-specific includes     |
| [.gitconfig-linux](./.gitconfig-linux)     | Linux-specific settings (editor, credential cache)                                         |
| [.gitconfig-macos](./.gitconfig-macos)     | macOS-specific settings (VS Code editor, Keychain credentials)                             |
| [.gitconfig-windows](./.gitconfig-windows) | Windows-specific settings (VS Code editor, Git Credential Manager, symlinks)               |
| [.gitattributes](./.gitattributes)         | Line ending normalization, language-aware diffs, binary file handling                      |
| [.gitignore](./.gitignore)                 | Comprehensive global ignore patterns for macOS, Windows, Linux, editors, and build outputs |

## Usage

### As a Global Git Config

```bash
# Install globally first
pnpm add --global @famiglio/git-config

PKG_DIR="$(pnpm root --global)/@famiglio/git-config"

# Preserve existing unrelated include.path values
EXISTING_PATHS=()
while IFS= read -r line; do
  [ -n "$line" ] && EXISTING_PATHS+=("$line")
done < <(git config --global --get-all include.path 2> /dev/null || true)

# Clear all include.path values
git config --global --unset-all include.path 2> /dev/null || true

# Restore unrelated paths (not managed by this package)
MANAGED_PATHS=("$PKG_DIR/.gitconfig-linux" "$PKG_DIR/.gitconfig-macos" "$PKG_DIR/.gitconfig-windows" "$PKG_DIR/.gitconfig")
for path in "${EXISTING_PATHS[@]}"; do
  if [[ ! " ${MANAGED_PATHS[@]} " =~ " ${path} " ]]; then
    git config --global --add include.path "$path"
  fi
done

# Platform config for this OS, selected at setup time
# (use .gitconfig-linux, .gitconfig-macos, or .gitconfig-windows)
git config --global --add include.path "$PKG_DIR/.gitconfig-linux"

# Main config (appended after the platform config)
git config --global --add include.path "$PKG_DIR/.gitconfig"

# Link gitattributes
git config --global core.attributesFile "$PKG_DIR/.gitattributes"

# Link global gitignore
git config --global core.excludesFile "$PKG_DIR/.gitignore"
```

### As a Project-Local Config

```bash
# Symlink the main config (keeps package updates in sync)
ln -s node_modules/@famiglio/git-config/.gitconfig .gitconfig

# Copy .gitattributes and .gitignore so they exist as real files in a
# fresh clone, before dependencies are installed.
# Uses -i to prompt before overwriting existing files; merge custom rules manually if present.
cp -i node_modules/@famiglio/git-config/.gitattributes .gitattributes
cp -i node_modules/@famiglio/git-config/.gitignore .gitignore
```

Then include `.gitconfig` from the local Git configuration. Git resolves the path from `.git/config`, so it is `../.gitconfig`. Git reads the committed `.gitattributes` and `.gitignore` by itself:

```bash
git config --local --replace-all include.path ../.gitconfig '^\.\./\.gitconfig$'
```

Git does not share `.git/config`, so every clone runs that command. Add it to the `prepare` script of `package.json`, which `pnpm install` runs. When the project already has a `prepare` script, append the command with `&&` instead of replacing it:

```json
"prepare": "git config --local --replace-all include.path ../.gitconfig '^\\.\\./\\.gitconfig$'"
```

## Configuration Details

### Main Configuration (`.gitconfig`)

**User Settings**

- `useConfigOnly = true` — Forces explicit `user.name` and `user.email` configuration (prevents Git from guessing)

**Initialization**

- `init.defaultBranch = main` — Sets default branch name for new repositories

**Core Settings**

- `core.autocrlf = input` — Converts CRLF to LF on commit, keeps LF on checkout
- `core.safecrlf = warn` — Warns on mixed line endings
- `core.filemode = false` — Ignores executable bit changes across filesystems
- `core.quotepath = false` — Displays non-ASCII characters without escaping

> Ignore rules are not configured via `core.excludesfile`; copy or merge `.gitignore` into your repository root using the setup commands above (or run `git config --global core.excludesfile <path>` if you want a global ignore file).

**Pull & Fetch**

- `pull.rebase = true` — Rebases local commits on top of fetched changes
- `fetch.prune = true` — Removes stale remote-tracking branches
- `fetch.pruneTags = false` _(disabled by default; commented out in `.gitconfig`)_ — Removes stale local tags when opted in (set `git config --local fetch.pruneTags true` or uncomment in `.gitconfig`)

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

**Platform-Specific Includes** (selected at setup time)

- Linux → `.gitconfig-linux`
- macOS → `.gitconfig-macos`
- Windows → `.gitconfig-windows`

**Local Overrides**

- `~/.gitconfig.local` — For user.name, user.email, signing keys (untracked)

### Linux (`.gitconfig-linux`)

- Editor: `nano`
- Credentials: `cache --timeout=3600` (1-hour in-memory cache)

### macOS (`.gitconfig-macos`)

- Editor: `code --wait` (VS Code)
- Credentials: `osxkeychain` (native Keychain)

### Windows (`.gitconfig-windows`)

- Editor: `code --wait` (VS Code)
- `core.fscache = true` — Filesystem caching for large repos
- `core.symlinks = true` — Native symbolic links support
- Credentials: `manager` (Git Credential Manager)

### Git Attributes (`.gitattributes`)

- **Default**: `text=auto eol=lf` — Normalizes to LF on all platforms
- **Windows scripts**: `*.bat`, `*.cmd` → CRLF
- **Language-aware diffs**: Python, Markdown, CSS, HTML, Bash
- **SVG**: Text (diffable XML)
- **Binary files**: Images, fonts, documents, audio/video, archives
- **Lock files**: Marked `linguist-generated=true` for GitHub stats

### Global Gitignore (`.gitignore`)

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

`.gitattributes` follows the rule [`same-line-endings`](https://github.com/famiglio/spellbook/tree/main/docs/standards/repository.md#same-line-endings) of the repository standard, and `.gitignore` the rule [`complete-gitignore`](https://github.com/famiglio/spellbook/tree/main/docs/standards/repository.md#complete-gitignore). Lock files stay in Git, as [`committed-lock-file`](https://github.com/famiglio/spellbook/tree/main/docs/standards/dependencies.md#committed-lock-file) says.

## License

[MIT](./LICENSE)
