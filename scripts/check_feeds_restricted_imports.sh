#!/usr/bin/env bash
set -euo pipefail

# Forbidden legacy routes from src/components/feeds/**:
# - absolute: src/components/Post*, src/components/Opinion*, src/components/FeedItem*, src/components/feedItem*
# - relative climbing out of feeds to components root: ../../Post*, ../../../Opinion*, etc.
PATTERN="(from|import\\()\\s*['\"]((src/components/(Post|Opinion|FeedItem|feedItem)[^'\"]*)|((\\.\\./){2,}(Post|Opinion|FeedItem|feedItem)[^'\"]*))['\"]"

if rg -n -P --glob 'src/components/feeds/**/*.{js,jsx,ts,tsx}' "$PATTERN" src/components/feeds; then
  echo "❌ Found forbidden legacy imports in src/components/feeds"
  exit 1
fi

echo "✅ No forbidden legacy imports in src/components/feeds"
