---
name: spellbook-configure-git
description: Adds and updates the Git configuration of @famiglio/git-config for global user defaults or project-local .gitconfig, .gitattributes, and .gitignore files. Use when the user sets up Git defaults on a machine or repository, or wants to fix line endings, aliases, or ignore patterns with the @famiglio configs.
license: MIT
compatibility: Needs Git, Node.js, and pnpm.
metadata:
  author: famiglio
  package: '@famiglio/git-config'
---

# Configure Git

1. See what the repository and the user's global Git configuration already have:

   ```sh
   ls -la .gitconfig .gitattributes .gitignore 2> /dev/null || true
   git config --local --get-all include.path
   git config --global --get-regexp '^(include\.path|core\.attributesfile|core\.excludesfile)$'
   cat package.json
   ```

2. Ask the user whether they want **project-local** setup (recommended for teams) or **global** setup (personal defaults). For global setup, go to step 7. For project-local setup, say what will change before you start: a dev dependency, `.gitattributes`, `.gitignore`, `include.path` in `.git/config`, and the `prepare` script. Never overwrite or delete an existing file without asking first.

3. Install `@famiglio/git-config` as a dev dependency, if `package.json` does not have it yet:

   ```sh
   pnpm add -D @famiglio/git-config
   ```

4. Copy the files that are missing, and include `.gitconfig` from the package:

   ```sh
   cp -n node_modules/@famiglio/git-config/assets/.gitattributes .gitattributes
   cp -n node_modules/@famiglio/git-config/assets/.gitignore .gitignore
   git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig '@famiglio/git-config/'
   git config --show-origin --get alias.lg
   ```

   If `.gitattributes` or `.gitignore` already exists, run `diff` against the files in `node_modules/@famiglio/git-config/assets/` and merge missing rules by hand without overwriting project rules. Git skips an include that does not exist without an error, so check that the last command names the file in `node_modules`.

5. Git does not share `.git/config` across clones, so the include command has to run in each one. The `prepare` script does it, but it runs on every `pnpm install` for everyone who works on the project: show it to the user, and add it to `package.json` only if they agree. Append it with `&&` if `prepare` already exists:

   ```json
   {
     "scripts": {
       "prepare": "git config --local --replace-all include.path ../node_modules/@famiglio/git-config/assets/.gitconfig \"@famiglio/git-config/\""
     }
   }
   ```

6. Version 6 of the package used a `.gitconfig` link in the project. Check if there is one:

   ```sh
   readlink .gitconfig
   ```

   Only if it points to `@famiglio/git-config`, tell the user that it is not needed any more, and ask if they want to remove the link and its `../.gitconfig` include. In every other case, `.gitconfig` belongs to the project: leave it and its include as they are. Then go to step 8.

7. For global setup, do not run the commands yourself, because they change Git for every repository of the user. Give the user the commands of [As a Global Git Config](https://github.com/famiglio/spellbook/tree/main/packages/git-config#as-a-global-git-config) to read and run, with the platform file of their system from the global package: `node_modules/@famiglio/git-config/assets/.gitconfig-linux`, `node_modules/@famiglio/git-config/assets/.gitconfig-macos`, or `node_modules/@famiglio/git-config/assets/.gitconfig-windows`. Before that, tell them about each value from step 1 that the commands would replace, such as their own `core.attributesFile` or `core.excludesFile`. Personal identity and signing keys (`user.name`, `user.email`, `commit.gpgsign`) go in `~/.gitconfig.local`, which loads last.

8. Verify the active configuration and the repository files, and tell the user what changed. In project-local setup, the files to commit are `.gitattributes`, `.gitignore`, `package.json`, and `pnpm-lock.yaml`:

   ```sh
   git config --show-origin --get-all include.path
   git config --show-origin --get alias.lg
   git status --short
   ```
