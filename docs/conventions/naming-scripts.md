# Naming Scripts

The names of the `package.json` scripts tell you what a script does and whether it changes files. They loosely follow the [ESLint package.json conventions](https://eslint.org/docs/latest/contribute/package-json-conventions).

## Rules

1. **A script that can check or fix comes in a pair.** The `:check` script never changes a file. The `:fix` script changes files to fix what the check reports.

   | Check        | Fix        |
   | ------------ | ---------- |
   | `lint:check` | `lint:fix` |
   | `fmt:check`  | `fmt:fix`  |

2. **A script that can only check has one name, with no suffix.** One script is enough when there is nothing to fix, for example `lint:spelling` and `lint:types`.
3. **Combined runs join the actions with `+`**, and keep the `:check` or `:fix` suffix, for example `lint+fmt:check` and `lint+fmt:fix`.
4. **Name what the script checks or builds, not the tool that does it.** Use `lint:check`, not `lint:eslint`.
5. **Use `fmt` for formatting**, not `format`.
6. **Some scripts are exempt** and keep their usual names: `build`, `commit`, `prepare`, `test`, `test:coverage`, and the `release:*` scripts.
7. **A name that starts with `.` holds the shared options of a tool**, such as `.eslint` for `eslint --no-warn-ignored`. The other scripts call it with `pnpm run`, so the options are written once. Do not run these scripts on their own.
8. **Keep the scripts sorted.** Prettier sorts them when it formats `package.json`.

## Scripts of This Repository

| Script            | Runs                                                     | Changes files |
| ----------------- | -------------------------------------------------------- | ------------- |
| `build`           | `turbo run build`                                        | yes, `dist/`  |
| `commit`          | `czg`, the interactive commit prompt                     | no            |
| `fmt:check`       | `prettier --check .`                                     | no            |
| `fmt:fix`         | `prettier --write .`                                     | yes           |
| `lint:check`      | `eslint .`, then `lint:types`, then `lint:spelling`      | no            |
| `lint:fix`        | `eslint --fix .`                                         | yes           |
| `lint:spelling`   | `cspell .`                                               | no            |
| `lint:types`      | `turbo run lint:types`, which runs `tsc` in each package | no            |
| `lint+fmt:check`  | `lint:check`, then `fmt:check`                           | no            |
| `lint+fmt:fix`    | `lint:fix`, then `fmt:fix`                               | yes           |
| `prepare`         | `lefthook install`                                       | no            |
| `release:publish` | `drpx`                                                   | yes           |
| `test`            | `turbo run test`                                         | no            |
| `test:coverage`   | `turbo run test:coverage`                                | no            |

The jobs of the Lefthook hooks in `.config/lefthook.yml` use the same names as the scripts that they match, such as `lint:fix` and `fmt:fix`.
