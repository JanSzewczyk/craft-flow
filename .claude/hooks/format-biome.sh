#!/bin/bash
# The hook input arrives as JSON on stdin.
FILE=$(node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{try{process.stdout.write(JSON.parse(d).tool_input.file_path||'')}catch{}})")

[[ -n "$FILE" ]] || exit 0

cd "$CLAUDE_PROJECT_DIR" || exit 0

# Ignored paths come from biome.json.
npx --no-install biome format --write --files-ignore-unknown=true --no-errors-on-unmatched "$FILE" > /dev/null 2>&1

exit 0
