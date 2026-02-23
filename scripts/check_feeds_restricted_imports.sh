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

# Enforce canonical casing for feed barrel imports from interfaces/components.
# On case-sensitive file systems, importing `components/Feeds` fails because the
# real folder is `components/feeds`.
CASE_PATTERN="(from|import\\()\\s*['\"][^'\"]*components/Feeds[^'\"]*['\"]"

if rg -n -P --glob 'src/**/*.{js,jsx,ts,tsx}' "$CASE_PATTERN" src; then
  echo "❌ Found non-canonical casing imports (components/Feeds). Use components/feeds"
  exit 1
fi

echo "✅ No non-canonical casing imports for feeds barrel"
