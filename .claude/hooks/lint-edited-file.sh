#!/usr/bin/env bash
# Lints the file Claude just edited and hands any errors or warnings back to it.

file=$(jq -r '.tool_input.file_path // empty')
root=${CLAUDE_PROJECT_DIR:-$(pwd)}

case "$file" in
	"$root"/src/routeTree.gen.ts) exit 0 ;;
	"$root"/src/*.ts | "$root"/src/*.tsx) ;;
	*) exit 0 ;;
esac

[ -f "$file" ] || exit 0
cd "$root" || exit 0

oxlint_out=$(bunx oxlint --deny-warnings "$file" 2>&1)
oxlint_status=$?
eslint_out=$(bunx eslint --max-warnings 0 "$file" 2>&1)
eslint_status=$?

if [ "$oxlint_status" -eq 0 ] && [ "$eslint_status" -eq 0 ]; then
	exit 0
fi

{
	echo "Lint failed for ${file#"$root"/}. Fix these before moving on."
	[ "$oxlint_status" -ne 0 ] && echo "$oxlint_out" | grep -v "Contract entry"
	[ "$eslint_status" -ne 0 ] && echo "$eslint_out"
} >&2

exit 2
