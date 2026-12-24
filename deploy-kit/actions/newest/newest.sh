#!/usr/bin/env bash
# Sets outdated=true when a newer commit on the branch has already passed the
# same tests. See action.yml. Needs GH_TOKEN, REPO, SHA, BRANCH, TESTS.
set -euo pipefail

newer=$(gh api "repos/$REPO/compare/$SHA...$BRANCH" --jq '.commits[].sha')
passed=$(gh api "repos/$REPO/actions/workflows/$TESTS/runs?branch=$BRANCH&status=success&per_page=100" --jq '.workflow_runs[].head_sha')

outdated=false
for sha in $newer; do
  if grep -qx "$sha" <<< "$passed"; then outdated=true; found=$sha; fi
done

echo "outdated=$outdated" >> "$GITHUB_OUTPUT"
if [ "$outdated" = true ]; then
  echo "::notice::Not deployed: ${SHA:0:7} is older than ${found:0:7}, which has passed its tests and has its own deploy."
fi
