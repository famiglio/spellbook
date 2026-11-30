#!/bin/sh
# Publishes the packages of the workspace to npmjs.com and pushes the release.
#
# Run it after "pnpm release:version" and the "chore(release)" commit. See
# docs/contribute/releases.md.
#
# The script is POSIX sh, so it runs with sh, dash, bash or zsh.

set -eu

usage() {
  cat << 'EOF'
Usage: scripts/publish.sh [options]

Publish the new versions of the packages to npmjs.com, check them on the
registry, then push the commit and the tags.

Options:
  --otp <code>   One-time password for npm two-factor authentication.
  --tag <name>   Publish with this npm dist-tag instead of "latest".
  --no-push      Publish, but do not push the commit and the tags.
  --dry-run      Run the checks and list what would be published. Change nothing.
  -h, --help     Show this help.
EOF
}

# ---------------------------------------------------------------------------
# Output helpers
# ---------------------------------------------------------------------------

info() { printf '==> %s\n' "$*"; }
warn() { printf 'warning: %s\n' "$*" >&2; }
fail() {
  printf 'error: %s\n' "$*" >&2
  exit 1
}

need() {
  command -v "$1" > /dev/null 2>&1 || fail "'$1' is not installed or not in PATH."
}

# ---------------------------------------------------------------------------
# Options
# ---------------------------------------------------------------------------

otp=''
dist_tag=''
push=1
dry_run=0

while [ "$#" -gt 0 ]; do
  case "$1" in
    --otp)
      [ "$#" -ge 2 ] || fail '--otp needs a code.'
      otp=$2
      shift 2
      ;;
    --otp=*)
      otp=${1#--otp=}
      shift
      ;;
    --tag)
      [ "$#" -ge 2 ] || fail '--tag needs a name.'
      dist_tag=$2
      shift 2
      ;;
    --tag=*)
      dist_tag=${1#--tag=}
      shift
      ;;
    --no-push)
      push=0
      shift
      ;;
    --dry-run)
      dry_run=1
      shift
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      usage >&2
      fail "unknown option: $1"
      ;;
  esac
done

# ---------------------------------------------------------------------------
# Checks
# ---------------------------------------------------------------------------

need git
need node
need npm
need pnpm

root=$(git rev-parse --show-toplevel 2> /dev/null) || fail 'run the script inside the spellbook repository.'
cd "$root" || fail "cannot enter $root."

info 'Checking the Git state'

branch=$(git rev-parse --abbrev-ref HEAD)
[ "$branch" = 'main' ] || fail "you are on '$branch'. Switch to 'main' to publish."

[ -z "$(git status --porcelain)" ] || fail 'the working tree is not clean. Commit or stash your changes.'

git fetch --quiet origin main
[ -z "$(git rev-list HEAD..origin/main)" ] \
  || fail "'main' is behind 'origin/main'. Pull first."

# Pending changesets mean that "pnpm release:version" has not been run.
for file in .changeset/*.md; do
  [ -e "$file" ] || continue
  [ "$(basename "$file")" = 'README.md' ] && continue
  fail "pending changeset $file. Run 'pnpm release:version' and commit the result first."
done

info 'Checking npm'

# "changeset publish" publishes with pnpm, and pnpm keeps its own token in
# ~/.config/pnpm/auth.ini, so check the sign-in with pnpm, not npm.
npm_user=$(pnpm whoami --registry https://registry.npmjs.org/ 2> /dev/null) \
  || fail "pnpm is not signed in to npmjs.com. Run 'pnpm login', or fix the token in ~/.config/pnpm/auth.ini."
info "Signed in to npm as $npm_user"

registry=$(npm config get @famiglio:registry)
case "$registry" in
  '' | undefined | null | https://registry.npmjs.org | https://registry.npmjs.org/) ;;
  *) fail "the @famiglio scope goes to $registry. Point it to https://registry.npmjs.org/ (check your ~/.npmrc)." ;;
esac

# The public packages of the workspace, one "name version" per line.
packages=$(node -e '
  const fs = require("node:fs");
  const path = require("node:path");
  for (const dir of fs.readdirSync("packages").sort()) {
    const file = path.join("packages", dir, "package.json");
    if (!fs.existsSync(file)) continue;
    const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!pkg.private) console.log(pkg.name + " " + pkg.version);
  }
')
[ -n "$packages" ] || fail 'no public packages found in packages/.'

# All the packages share one version (the "fixed" group of .changeset/config.json).
version=$(printf '%s\n' "$packages" | awk '{ print $2 }' | sort -u)
[ "$(printf '%s\n' "$version" | wc -l)" -eq 1 ] \
  || fail "the packages do not share one version: $(printf '%s' "$version" | tr '\n' ' ')"
release_tag="v$version"

# The release tag can already exist, for example when GitHub Packages was
# published first. It must then be in the history of the current commit.
release_tag_exists=0
if git rev-parse -q --verify "refs/tags/$release_tag" > /dev/null; then
  git merge-base --is-ancestor "$release_tag" HEAD \
    || fail "the tag $release_tag is not in the history of the current commit. Did you run 'pnpm release:version'?"
  release_tag_exists=1
fi

info "Release $release_tag"

# is_published <name> <version>: true when the version is on npmjs.com.
is_published() {
  [ "$(npm view "$1@$2" version --registry https://registry.npmjs.org/ 2> /dev/null)" = "$2" ]
}

to_publish=''
while read -r name pkg_version; do
  if is_published "$name" "$pkg_version"; then
    info "  skip     $name@$pkg_version (already on npm)"
  else
    info "  publish  $name@$pkg_version"
    to_publish="$to_publish $name"
  fi
done << EOF
$packages
EOF

if [ "$dry_run" -eq 1 ]; then
  info 'Dry run: nothing was published or pushed.'
  exit 0
fi

# ---------------------------------------------------------------------------
# Publish
# ---------------------------------------------------------------------------

if [ -n "$to_publish" ]; then
  set -- release:publish
  [ -n "$otp" ] && set -- "$@" --otp "$otp"
  [ -n "$dist_tag" ] && set -- "$@" --tag "$dist_tag"

  info "Building and publishing (pnpm $*)"
  pnpm "$@" || fail 'the publish failed. Fix the problem and run the script again: it publishes only the remaining packages.'
else
  info 'Every package is already on npm. Nothing to publish.'
fi

# ---------------------------------------------------------------------------
# Verify
# ---------------------------------------------------------------------------

info 'Checking the packages on npmjs.com'

missing=''
while read -r name pkg_version; do
  # The registry can take a few seconds to show a new version.
  tries=0
  until is_published "$name" "$pkg_version"; do
    tries=$((tries + 1))
    [ "$tries" -ge 6 ] && break
    sleep 5
  done
  if is_published "$name" "$pkg_version"; then
    info "  ok       $name@$pkg_version"
  else
    warn "  missing  $name@$pkg_version"
    missing="$missing $name@$pkg_version"
  fi
done << EOF
$packages
EOF

[ -z "$missing" ] || fail "these versions are not on npm:$missing. Run the script again."

# ---------------------------------------------------------------------------
# Push
# ---------------------------------------------------------------------------

if [ "$push" -eq 0 ]; then
  info 'Skipping the push (--no-push). To push later:'
  printf '  git push --follow-tags\n  git tag -a %s -m %s\n  git push origin %s\n' "$release_tag" "$release_tag" "$release_tag"
  exit 0
fi

info 'Pushing the commit and the package tags'
git push --follow-tags origin main

# The shared tag starts the "Publish to GitHub Packages" workflow.
info "Pushing the release tag $release_tag"
[ "$release_tag_exists" -eq 1 ] || git tag -a "$release_tag" -m "$release_tag"
git push origin "$release_tag"

info "Done: $release_tag is on npmjs.com, and GitHub Packages publishing has started."
