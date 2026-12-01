## 🧙 Summary of Changes

<!-- Provide a brief description of what this PR introduces or fixes. -->

### 🎯 Motivation & Context

<!-- Why is this change required? What problem does it solve? -->

### 🔗 Related Issues

<!-- Link the issue(s) resolved by this PR. Examples: Closes #123, Fixes #456 -->

Closes #

---

## 🛠️ Type of Change

<!-- Please check the options that apply. -->

- [ ] 🐛 **Bug fix** (non-breaking change which fixes an issue)
- [ ] ✨ **New feature** (non-breaking change which adds functionality)
- [ ] 💥 **Breaking change** (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📝 **Documentation** (updates to docs, READMEs, or guides)
- [ ] ♻️ **Refactor** (code improvements without functional changes)
- [ ] ⚡ **Performance** (optimizations improving execution speed or resource usage)
- [ ] 🧪 **Tests** (adding missing tests or fixing existing tests)
- [ ] 🔧 **Chore / Tooling** (dependencies, CI/CD, build config)

---

## 📦 Affected Package(s)

<!-- Check all packages affected by this change. -->

- [ ] `@famiglio/commitlint-config`
- [ ] `@famiglio/cspell-config`
- [ ] `@famiglio/cz-config`
- [ ] `@famiglio/editorconfig`
- [ ] `@famiglio/eslint-plugin`
- [ ] `@famiglio/prettier-config`
- [ ] `@famiglio/shared-spells`
- [ ] `@famiglio/sbx`
- [ ] `@famiglio/typescript-config`
- [ ] `@famiglio/vscode-config`
- [ ] Workspace / Monorepo root

---

## ✅ Checklist

Before submitting this PR, please verify the following:

- [ ] My code follows the [code conventions](https://github.com/famiglio/spellbook/blob/main/docs/contribute/code-conventions.md), and new and changed exports have JSDoc comments.
- [ ] `pnpm build`, `pnpm lint` and `pnpm test` pass (new words go in `.config/cspell/project-words.txt`, or in `packages/cspell-config/src/words.ts` when every project needs them).
- [ ] I have added or updated tests in the `tests/` directory of each affected package.
- [ ] I have added a [changeset](https://github.com/famiglio/spellbook/blob/main/docs/contribute/releases.md#add-a-changeset) (`pnpm changeset`) if users of a package will notice the change.
- [ ] I have updated the package README and the docs where the behaviour or options of a package changed.
- [ ] New dependencies use a version from the pnpm catalog (`catalog:`) when other packages share them.
- [ ] My commits follow the [commit style](https://github.com/famiglio/spellbook/blob/main/docs/contribute/commit-style.md) (`pnpm commit`).
