---
name: spellbook-git-config
description: Add and update the Git configuration of @famiglio/git-config, which provides sensible cross-platform defaults for hooks, aliases, line endings, credentials, and ignore patterns. Use when the user sets up a new project, wants to share Git settings across machines, or needs to fix line-ending issues, credential handling, or ignored files in a project that uses the spellbook configs.
license: MIT
metadata:
  author: famiglio
  package: '@famiglio/git-config'
---

# spellbook Git Config

`@famiglio/git-config` provides a shareable Git configuration with:

- **Main config** (`.gitconfig`) — aliases, sensible defaults
- **Platform-specific configs** (`.gitconfig-linux`, `.gitconfig-macos`, `.gitconfig-windows`) — editor, credentials, filesystem settings
- **Git attributes** (`.gitattributes`) — line-ending normalization, language-aware diffs, binary handling
- **Global gitignore** (`.gitignore`) — comprehensive ignore patterns for macOS, Windows, Linux, editors, build outputs

The files can be used **globally** (linked via `git config --global include.path`) or **project-locally** (copied or symlinked into the project).

## Steps

### Option A: Global Configuration (recommended for personal use)

1. **Install** the package globally:

   ```sh
   pnpm add -g @famiglio/git-config
   ```

2. **Link the configs** globally:

   ```sh
   # Platform config for this OS, selected at setup time
   # (use .gitconfig-linux, .gitconfig-macos, or .gitconfig-windows)
   git config --global --replace-all include.path "$(pnpm root --global)/@famiglio/git-config/.gitconfig-linux"
   # Main config (appended after the platform config)
   git config --global --add include.path "$(pnpm root --global)/@famiglio/git-config/.gitconfig"
   
   # Git attributes
   git config --global core.attributesFile "$(pnpm root --global)/@famiglio/git-config/.gitattributes"
   
   # Global gitignore
   git config --global core.excludesFile "$(pnpm root --global)/@famiglio/git-config/.gitignore"
   ```

3. **Add local overrides** (user.name, user.email, signing keys) in `~/.gitconfig.local` — this file is untracked and loaded last.

### Option B: Project-Local Configuration (recommended for teams)

1. **Install** the package as a dev dependency:

   ```sh
   pnpm add -D @famiglio/git-config
   ```

2. **Symlink** `.gitconfig` and **copy** `.gitattributes` and `.gitignore` into the project:

   ```sh
   # Symlink approach for .gitconfig (keeps package updates in sync)
   ln -s node_modules/@famiglio/git-config/.gitconfig .gitconfig
   # Copy .gitattributes and .gitignore so they exist as real files in a
   # fresh clone, before dependencies are installed
   cp node_modules/@famiglio/git-config/.gitattributes .gitattributes
   cp node_modules/@famiglio/git-config/.gitignore .gitignore
   ```

3. **Add to the project's `.git/config`**:

   ```ini
   [include]
   path=.gitconfig

   [core]
   attributesFile=.gitattributes
   excludesFile=.gitignore
   ```

4. **Commit** `.gitconfig`, `.gitattributes`, and `.gitignore` to share the config with the team.

### Using the Script

Run the helper script to set up the configuration:

```sh
node path/to/spellbook-git-config/scripts/add-git-config.mjs
```

Options:

- `--mode global` — runs global setup (default)
- `--mode project` — runs project-local setup (copies/symlinks files)
- `--force` — overwrites existing files without asking
- `--copy` — copies files instead of symlinking (project mode only)

## Rules

- Never overwrite the user's existing Git config without asking.
- For project-local setup, commit the files so the team shares the same settings.
- Keep `~/.gitconfig.local` for personal settings (user.name, user.email, signing keys).
- When a new version of `@famiglio/git-config` is released, re-run the script to get updates.
- For global setup, the platform-specific config for the current OS is included at setup time — no `includeIf` location condition is needed.

## References

| File                                              | Read it to                                                                          |
| ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [config-details.md](references/config-details.md) | Learn each setting in .gitconfig, platform configs, .gitattributes, and .gitignore. |
| [by-hand.md](references/by-hand.md)               | Set up without the script, and understand global vs project-local tradeoffs.        |
