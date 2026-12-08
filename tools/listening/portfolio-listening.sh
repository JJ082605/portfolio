#!/usr/bin/env bash
# Updates data/listening.json (Home "on repeat" note) and pushes it to main.
# Installed as ~/.local/bin/portfolio-listening; run by portfolio-listening.timer.
# Works only in its own clone, never in the owner's working copies.
set -euo pipefail
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR

SHARE="$HOME/.local/share"
BASE="$SHARE/portfolio-listening"
REPO="$BASE/repo"
REMOTE="git@github.com:JJ082605/portfolio.git"
GIT_ID=(-c user.name=JJ082605 -c user.email=josephfan1209@gmail.com)

die() { echo "Refusing to run: $*" >&2; exit 1; }

# --- Path checks (no git yet) ---------------------------------------------
mkdir -p "$SHARE"
[ -L "$BASE" ] && die "$BASE is a symlink"
mkdir -p "$BASE"
[ -L "$BASE" ] && die "$BASE is a symlink"
[ -L "$REPO" ] && die "$REPO is a symlink"
# The exact path the clone must live at: real parent + /repo.
EXPECTED="$(realpath "$BASE")/repo"

# One run at a time. Append mode so a stray lock target is never truncated.
[ -L "$BASE/lock" ] && die "lock file is a symlink"
exec 9>>"$BASE/lock"
if ! flock -n 9; then
  echo "Another run is in progress; exiting"
  exit 0
fi

# Remove the clone dir (only this exact, non-symlink path) so it can be recloned.
reset_clone() {
  [ -L "$REPO" ] && die "$REPO is a symlink"
  [ "$(realpath -m "$REPO")" = "$EXPECTED" ] || die "clone path mismatch"
  echo "Clone is missing or broken; recloning"
  rm -rf -- "$EXPECTED"
}

# Guard. Run in a subshell: exit 1 = foreign repo or wrong path (stop);
# exit 2 = git can't read it (broken clone, safe to reclone); 0 = ok.
check_clone() {
  cd "$EXPECTED" || exit 1
  [ "$(pwd -P)" = "$EXPECTED" ] || die "working dir is not $EXPECTED"
  local top gitdir origin
  top="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 2
  gitdir="$(git rev-parse --absolute-git-dir 2>/dev/null)" || exit 2
  [ "$top" = "$EXPECTED" ] || die "git toplevel is not $EXPECTED"
  [ "$gitdir" = "$EXPECTED/.git" ] || die "git dir is not $EXPECTED/.git"
  # Missing or different origin: refuse, never delete.
  origin="$(git config --get remote.origin.url 2>/dev/null)" || die "no origin remote"
  [ "$origin" = "$REMOTE" ] || die "origin is not $REMOTE"
  exit 0
}

if [ -e "$REPO" ]; then
  if [ ! -d "$REPO/.git" ] || [ -L "$REPO/.git" ]; then
    reset_clone
  else
    rc=0; (check_clone) || rc=$?
    case "$rc" in
      0) ;;
      2) reset_clone ;;
      *) exit 1 ;;
    esac
  fi
fi
if [ ! -e "$REPO" ]; then
  echo "Cloning into the dedicated clone"
  git clone --quiet --depth 20 "$REMOTE" "$EXPECTED"
fi
(check_clone) || die "clone failed the guard"
cd "$EXPECTED"

# --- Sync with origin/main ------------------------------------------------
git rebase --abort 2>/dev/null || true
git merge --abort 2>/dev/null || true
git fetch --quiet origin main
git reset --quiet --hard origin/main
git clean -fdxq

if ! LISTEN_USER=JJ1209 node scripts/update-listening.mjs; then
  echo "update-listening.mjs failed; nothing committed" >&2
  exit 1
fi

st="$(git status --porcelain -- data/listening.json)"
if [ -z "$st" ]; then
  echo "No change to data/listening.json"
  exit 0
fi

git "${GIT_ID[@]}" commit --quiet -m "Update listening note" -- data/listening.json

for attempt in 1 2 3; do
  if git push --quiet origin HEAD:main; then
    echo "Pushed $(git rev-parse --short HEAD) to main"
    exit 0
  fi
  echo "Push attempt $attempt failed" >&2
  [ "$attempt" -lt 3 ] || break
  sleep 5
  git "${GIT_ID[@]}" pull --quiet --rebase origin main || { git rebase --abort 2>/dev/null || true; }
done
exit 1
