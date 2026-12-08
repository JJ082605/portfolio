#!/usr/bin/env bash
# Updates data/listening.json (Home "on repeat" note) and pushes it to main.
# Installed as ~/.local/bin/portfolio-listening; run by portfolio-listening.timer.
# Works only in its own clone, never in the owner's working copies.
set -euo pipefail

BASE="$HOME/.local/share/portfolio-listening"
REPO="$BASE/repo"
REMOTE="git@github.com:JJ082605/portfolio.git"

mkdir -p "$BASE"

# One run at a time.
exec 9>"$BASE/lock"
if ! flock -n 9; then
  echo "Another run is in progress; exiting"
  exit 0
fi

if [ ! -d "$REPO/.git" ]; then
  echo "Cloning into the dedicated clone"
  git clone --quiet --depth 20 "$REMOTE" "$REPO"
fi

cd "$REPO"
# Guard: the destructive git commands below must only ever run in this clone.
if [ "$(pwd -P)" != "$(realpath -m "$REPO")" ] \
   || [ "$(git rev-parse --show-toplevel)" != "$(pwd -P)" ]; then
  echo "Refusing to run: not in the dedicated clone" >&2
  exit 1
fi

git fetch --quiet origin main
git reset --quiet --hard origin/main
git clean -fdxq

if ! LISTEN_USER=JJ1209 node scripts/update-listening.mjs; then
  echo "update-listening.mjs failed; nothing committed" >&2
  exit 1
fi

if [ -z "$(git status --porcelain data/listening.json)" ]; then
  echo "No change to data/listening.json"
  exit 0
fi

git -c user.name=JJ082605 -c user.email=josephfan1209@gmail.com \
  commit --quiet -m "Update listening note" -- data/listening.json

for attempt in 1 2 3; do
  if git push --quiet origin HEAD:main; then
    echo "Pushed $(git rev-parse --short HEAD) to main"
    exit 0
  fi
  echo "Push attempt $attempt failed" >&2
  [ "$attempt" -lt 3 ] || break
  sleep 5
  git -c user.name=JJ082605 -c user.email=josephfan1209@gmail.com \
    pull --quiet --rebase origin main || { git rebase --abort 2>/dev/null || true; }
done
exit 1
