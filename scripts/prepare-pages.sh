#!/usr/bin/env bash
set -euo pipefail
if [[ "$(git branch --show-current)" != main || -n "$(git status --porcelain)" ]]; then
  echo 'Commit source changes on main before preparing a release.' >&2
  exit 1
fi
npm run build
if [[ ! -e .pages/.git ]]; then
  if git show-ref --verify --quiet refs/heads/gh-pages; then
    git worktree add .pages gh-pages
  elif git show-ref --verify --quiet refs/remotes/origin/gh-pages; then
    git worktree add -b gh-pages .pages origin/gh-pages
  else
    git worktree add --orphan -b gh-pages .pages
  fi
fi
[[ "$(git -C .pages branch --show-current)" == gh-pages ]]
[[ -z "$(git -C .pages status --porcelain)" ]] || { echo 'Commit or move pending changes in .pages first.' >&2; exit 1; }
# Retain immutable assets used by earlier catalog revisions.
rsync -a --delete --exclude='/.git' --filter='protect /catalog/v1/assets/***' dist/ .pages/
git -C .pages add .
if ! git -C .pages diff --cached --quiet; then
  git -C .pages commit -m "Publish Orbit Fit site from $(git rev-parse --short HEAD)"
fi
