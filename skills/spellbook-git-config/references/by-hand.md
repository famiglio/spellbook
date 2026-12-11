# Setting Up @famiglio/git-config by Hand

This guide explains how to set up the Git configuration without the helper script, and the tradeoffs between global and project-local modes.

## Global Setup (per user)

Best for: personal machines, sharing settings across all your projects.

```sh
# 1. Install globally
pnpm add -g @famiglio/git-config

# 2. Find the package root
PKG_ROOT="$(pnpm root --global)/@famiglio/git-config"

# 3. Link platform config for this OS, selected at setup time
# (use .gitconfig-linux, .gitconfig-macos, or .gitconfig-windows)
git config --global --replace-all include.path "$PKG_ROOT/.gitconfig-linux"

# 4. Link main config (appended after the platform config)
git config --global --add include.path "$PKG_ROOT/.gitconfig"

# 5. Link gitattributes
git config --global core.attributesFile "$PKG_ROOT/.gitattributes"

# 6. Link global gitignore
git config --global core.excludesFile "$PKG_ROOT/.gitignore"

# 7. Create local overrides file (for user.name, user.email, signing keys)
touch ~/.gitconfig.local
# Git automatically includes it via the [include] section in .gitconfig
```

**How it works:** Setup selects the platform-specific config for the current OS and adds it to the global `include.path` before the main config, so it applies in every repository regardless of checkout location. Your `~/.gitconfig.local` is loaded last, so it overrides everything.

**Tradeoffs:**

- ✅ One setup, works across all projects
- ✅ Automatically gets updates when you `pnpm up -g @famiglio/git-config`
- ❌ Not shared with team (each person must set it up)
- ❌ Requires global install

## Project-Local Setup (per project)

Best for: teams, CI/CD, ensuring everyone uses the same settings.

```sh
# 1. Install as dev dependency
pnpm add -D @famiglio/git-config

# 2. Symlink .gitconfig, copy .gitattributes and .gitignore into project root
# (.gitconfig symlink keeps updates in sync; the copied files exist as real
# files in a fresh clone, before dependencies are installed)
ln -s node_modules/@famiglio/git-config/.gitconfig .gitconfig
cp node_modules/@famiglio/git-config/.gitattributes .gitattributes
cp node_modules/@famiglio/git-config/.gitignore .gitignore

# 3. Add to project's .git/config
cat >> .git/config << 'EOF'
[include]
path=.gitconfig

[core]
attributesFile=.gitattributes
excludesFile=.gitignore
EOF

# 4. Commit the files and .git/config
git add .gitconfig .gitattributes .gitignore .git/config
git commit -m "chore(git): add shared git-config from @famiglio/git-config"
```

**Alternative: Copy `.gitconfig` instead of symlinking**

```sh
cp node_modules/@famiglio/git-config/.gitconfig .gitconfig
# .gitattributes and .gitignore are copied as above either way
# Then add to .git/config as above
```

**Tradeoffs:**

- ✅ Shared with team via Git
- ✅ Works in CI without global install
- ✅ Pinned to package version in lockfile
- ❌ Must re-run/copy when package updates
- ❌ Each project needs setup

## Hybrid Approach

Use global for personal settings, project-local for team-enforced settings:

1. Global: aliases, editor preferences, credential helpers
2. Project-local: `.gitattributes`, `.gitignore` (enforced via repo)

## Updating

### Global

```sh
pnpm up -g @famiglio/git-config
# No re-linking needed; paths stay the same
```

### Project-Local (symlinked `.gitconfig`)

```sh
pnpm up @famiglio/git-config
# The .gitconfig symlink automatically points to the new version;
# re-copy the other two files:
cp node_modules/@famiglio/git-config/.gitattributes .gitattributes
cp node_modules/@famiglio/git-config/.gitignore .gitignore
git add .gitattributes .gitignore
git commit -m "chore(git): update @famiglio/git-config"
```

### Project-Local (copied)

```sh
pnpm up @famiglio/git-config
# Re-copy files:
cp node_modules/@famiglio/git-config/.gitconfig .gitconfig
cp node_modules/@famiglio/git-config/.gitattributes .gitattributes
cp node_modules/@famiglio/git-config/.gitignore .gitignore
git add .gitconfig .gitattributes .gitignore
git commit -m "chore(git): update @famiglio/git-config"
```

## Verification

Check that the config is loaded:

```sh
# List all config sources
git config --list --show-origin

# Check specific settings
git config --get core.autocrlf
git config --get include.path
git config --get core.attributesFile
git config --get core.excludesFile

# Test aliases
git st
git lg
```

## Troubleshooting

**Config not loading?**

- Check `git config --list --show-origin` for the include.path
- Ensure paths are absolute, not relative
- For global: verify `pnpm root --global` returns the correct path

**Platform-specific config not loading?**

- Setup included the platform file for the current OS: `.gitconfig-linux` (Linux), `.gitconfig-macos` (macOS), or `.gitconfig-windows` (Windows)
- Check `git config --global --get-all include.path` lists that platform file before `.gitconfig`; re-run setup if it does not

**Want to override a setting?**

- Global: add to `~/.gitconfig.local`
- Project: add to `.git/config` after the `[include]` section, or modify the symlinked/copied file
