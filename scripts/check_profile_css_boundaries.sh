#!/usr/bin/env bash
set -euo pipefail

PARTS_SCOPE='src/interfaces/Profile/parts/**/*.{js,jsx,ts,tsx,css}'
PROFILE_SCOPE='src/interfaces/Profile/**/*.{js,jsx,ts,tsx,css}'

PARTS_TO_CENTRAL_PATTERN="(from|import\\()\\s*['\"][^'\"]*Profile\\.module\\.css['\"]"
CENTRAL_TO_PARTS_PATTERN="(from|import\\()\\s*['\"][^'\"]*parts/.+\\.module\\.css['\"]"

if rg -n -P --glob "$PARTS_SCOPE" "$PARTS_TO_CENTRAL_PATTERN" src/interfaces/Profile; then
  echo "❌ Found forbidden imports from Profile parts into Profile.module.css"
  exit 1
fi

echo "✅ No imports from Profile parts into Profile.module.css"

if rg -n -P --glob "$PROFILE_SCOPE" "$CENTRAL_TO_PARTS_PATTERN" src/interfaces/Profile; then
  echo "❌ Found forbidden imports from Profile shell into part module CSS"
  exit 1
fi

echo "✅ No imports from Profile shell into part module CSS"
