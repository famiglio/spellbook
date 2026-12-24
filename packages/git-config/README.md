# @famiglio/git-config

A shareable Git configuration with settings, aliases, attributes and ignore patterns, providing sensible defaults for cross-platform development.

## Installation

```bash
pnpm add @famiglio/git-config
```

## Files

| File                                              | Description                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [.gitconfig](./assets/.gitconfig)                 | Main Git configuration with aliases and sensible defaults                                  |
| [.gitconfig-linux](./assets/.gitconfig-linux)     | Linux-specific settings (editor, credential cache)                                         |
| [.gitconfig-macos](./assets/.gitconfig-macos)     | macOS-specific settings (VS Code editor, Keychain credentials)                             |
| [.gitconfig-windows](./assets/.gitconfig-windows) | Windows-specific settings (VS Code editor, Git Credential Manager, symlinks)               |
| [.gitattributes](./assets/.gitattributes)         | Line ending normalization, language-aware diffs, binary file handling                      |
| [.gitignore](./assets/.gitignore)                 | Comprehensive global ignore patterns for macOS, Windows, Linux, editors, and build outputs |

## Usage

### As a Global Git Config

```bash
# Install globally first
pnpm add --global @famiglio/git-config

PKG_DIR="$(pnpm root --global)/@famiglio/git-config/assets"

# Preserve existing unrelated include.path values
EXISTING_PATHS=()
while IFS= read -r line; do
  [ -n "$line" ] && EXISTING_PATHS+=("$line")
done < <(git config --global --get-all include.path 2> /dev/null || true)

# Clear all include.path values
git config --global --unset-all include.path 2> /dev/null || true

# Restore unrelated paths: the ones of this package, in any version, go
for path in "${EXISTING_PATHS[@]}"; do
  if [[ "$path" != *"/@famiglio/git-config/"* ]]; then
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

Copy `.gitattributes` and `.gitignore`, so that they exist as real files in a fresh clone, before the dependencies are installed. `-i` asks before it overwrites a file; merge the rules of the project by hand if it has some:

```bash
cp -i node_modules/@famiglio/git-config/assets/.gitattributes .gitattributes
cp -i node_modules/@famiglio/git-config/assets/.gitignore .gitignore
```

Then include `.gitconfig` from the package, so that it follows each update of the package. Git resolves the path from `.git/config`, so it starts with `../`:

```bash
git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig '@famiglio/git-config/'
```

Git does not share `.git/config`, so every clone runs that command. Add it to the `prepare` script of `package.json`, which `pnpm install` runs. When the project already has a `prepare` script, append the command with `&&` instead of replacing it:

```json
"prepare": "git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig \"@famiglio/git-config/\""
```

> [!WARNING]
> Git skips an `include.path` that does not exist, without an error. Check that the include works with `git config --show-origin --get alias.lg`: it names the file in `node_modules`.

### Move from version 6

Version 7 moves the files to `assets/`. The exports, such as `@famiglio/git-config/gitconfig`, keep their names.

1. Replace the old include, `../.gitconfig` or `../node_modules/@famiglio/git-config/.gitconfig`, with the new one, and change the `prepare` script in the same way:

   ```bash
   git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig '(^\.\./\.gitconfig$|@famiglio/git-config/)'
   ```

2. Delete the `.gitconfig` link of the project, if it has one: `rm .gitconfig`.
3. For the global setup, run it again, with the new `PKG_DIR`.
4. Change the scripts that copy a file of the package, such as `npm:@famiglio/git-config/.gitattributes`, to the path in `assets/`.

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

> `.gitconfig` does not set `core.excludesFile`. The [global setup](#as-a-global-git-config) sets it; for a project, copy `.gitignore` instead.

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

**Platform Files** (`.gitconfig` does not include them: the [global setup](#as-a-global-git-config) adds the one for your system)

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
