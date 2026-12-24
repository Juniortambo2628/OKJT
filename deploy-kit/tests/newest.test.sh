#!/usr/bin/env bash
# Tests deploy-kit/actions/newest/newest.sh with a stand-in for `gh`.
# Run: bash deploy-kit/tests/newest.test.sh
set -uo pipefail
script="$(cd "$(dirname "$0")" && pwd)/../actions/newest/newest.sh"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
fails=0

# NEWER: commits after this one. PASSED: commits whose tests passed. DOWN: the lookup that fails.
cat > "$tmp/gh" <<'GH'
#!/usr/bin/env bash
case "$2" in
  repos/me/app/compare/aaaaaaa1...main) [ "${DOWN:-}" = compare ] && exit 1; printf '%s\n' $NEWER ;;
  repos/me/app/actions/workflows/7/runs\?branch=main*status=success*) [ "${DOWN:-}" = runs ] && exit 1; printf '%s\n' $PASSED ;;
  *) echo "unexpected: $2" >&2; exit 9 ;;
esac
GH
chmod +x "$tmp/gh"

check() { # name, expected exit, expected output line, then VAR=value …
  local name=$1 code=$2 want=$3 got; shift 3
  : > "$tmp/out"
  env "$@" PATH="$tmp:$PATH" GITHUB_OUTPUT="$tmp/out" GH_TOKEN=x REPO=me/app SHA=aaaaaaa1 BRANCH=main TESTS=7 bash "$script" > "$tmp/log" 2>&1
  got=$?
  if [ "$got" = "$code" ] && [ "$(cat "$tmp/out")" = "$want" ]; then echo "ok   $name"
  else echo "FAIL $name (exit $got, output '$(cat "$tmp/out")')"; cat "$tmp/log"; fails=$((fails + 1)); fi
}

check "the newest version deploys" 0 "outdated=false" NEWER= PASSED=aaaaaaa1
check "an older version is left out once a newer one has passed" 0 "outdated=true" NEWER="bbbbbbb2 ccccccc3" PASSED="ccccccc3 aaaaaaa1"
check "a newer version that hasn't passed doesn't hold this one back" 0 "outdated=false" NEWER=bbbbbbb2 PASSED=aaaaaaa1
check "part of another commit's id isn't a match" 0 "outdated=false" NEWER=bbbbbbb PASSED=bbbbbbb2
check "no answer about newer versions: stop, don't guess" 1 "" NEWER= PASSED=aaaaaaa1 DOWN=compare
check "no answer about what passed: stop, don't guess" 1 "" NEWER=bbbbbbb2 PASSED= DOWN=runs

[ "$fails" = 0 ] || { echo "$fails failed"; exit 1; }
