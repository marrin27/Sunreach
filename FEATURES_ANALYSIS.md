# Features Directory Analysis - Tier 2 Documentation Priorities

## Overview
The `src/features` directory contains 8 domain-specific feature modules. Each follows a layered architecture with repositories (data access), routing services, contexts, and model utilities.

---

## 1. **FEEDS** (4 files)
**Purpose:** Cross-cutting feed resolution and route handling for news/opinion entities across all feeds.

### Structure
```
feeds/
├── repositories/
│   └── feedEntityRepository.js          [HIGH PRIORITY]
└── routing/
    ├── feedRouteService.js              [HIGH PRIORITY]
    ├── useFeedRouteBridge.js            [HIGH PRIORITY - Hook]
    ├── feedRouteScrollPolicy.js         [HIGH PRIORITY]
    └── __tests__/
```

### Key Exported Functions
- **feedEntityRepository.js** (Canonical data access)
  - `getCanonicalNewsEntities()` - Aggregates all news from all sources
  - `resolveScopeForumId()` - Determines forum from scope context
  - `findNewsById()` - Resolves entities by ID across all feeds
  - `deriveRouteContext()` - **Critical for navigation** - determines forum vs handle scope

- **feedRouteService.js** (Route parsing & building)
  - `parseDetailPath()` - Parses news/opinion detail routes
  - Route builders for all feed types
  - Normalization for handles, forums, media types

- **useFeedRouteBridge.js** (React hook for navigation)
  - Manages scroll restoration between feed and detail views
  - Integrates with `feedRouteScrollPolicy`
  - Handles back navigation and query parameters

- **feedRouteScrollPolicy.js** (Scroll restoration logic)
  - `getFeedRouteEntityId()` - Identifies current entity for scroll state
  - `shouldRestoreFeedScroll()` - Determines if scroll should be restored

### File Counts by Type
| Type | Count |
|------|-------|
| Repository | 1 |
| Routing Services | 3 |
| Hooks | 1 |
| Tests | 2 |

### Dependencies
- Imports from `profile/selectors`, `news/selectors`, `opinion/selectors`
- Exports used by: `NewsDetailPanel`, `TrendDetail`, `feeds` components
- **Critical for:** All feed-based navigation and scroll restoration

---

## 2. **FORUMS** (14+ files in subdirectory)
**Purpose:** Forum domain model with mutations, selectors, content management, and publication.

### Structure
```
forums/
└── repositories/
    └── forum/
        ├── index.js                    [BARREL EXPORT - HIGH PRIORITY]
        ├── selectors.js                [HIGH PRIORITY]
        ├── mutations.js                [HIGH PRIORITY]
        ├── content.js                  [HIGH PRIORITY]
        ├── helpers.js                  [HIGH PRIORITY]
        ├── homeFeed.js                 [HIGH PRIORITY]
        ├── seed.js                     [Reference Data]
        └── constants.js                [Constants]
```

### Key Exported Functions
- **selectors.js** (Query layer)
  - `getAllForos()` - All forums
  - `getForoById(forumId)` - Single forum retrieval
  - `getForoByRouteId(routeId)` - Route-based lookup (normalized)
  - `getForoByRouteOrId()` - Flexible lookup
  - `getForosForTab(tabId)` - Tab-filtered forums
  - `getForosByMemberHandle()` - Forums by user membership
  - `getForumRoleForHandle()` - User role in forum

- **mutations.js** (State changes)
  - `createForum()` - Forum creation
  - `updateForum()` - Forum updates
  - `toggleForumMembership()` - Join/leave
  - `setForumMemberRole()` - Role management
  - `moderateForumMember()` - Moderation actions

- **content.js** (Feed content)
  - `getForoPublications()` - Forum publications
  - `getForoNewsItems()` - News in forum
  - `getForoOpinionItems()` - Opinions in forum
  - `publishForoDraftPublication()` - Publish news/opinion to forum
  - `publishForoCommunication()` - Forum announcements

- **helpers.js** (Utilities)
  - `buildForumRules()` - Forum rule generation
  - `annotateNewsWithRole()` - Add user role to news
  - `annotateCommentWithRole()` - Add role to comments
  - `getForumMemberRoleMap()` - Build role lookup map

- **homeFeed.js** (Forum homepage)
  - `buildForumHomeFeedData()` - Construct forum feed for home
  - `decorateForumNewsForFeed()` - Format news for display

### File Counts by Type
| Type | Count |
|------|-------|
| Selectors | 1 |
| Mutations | 1 |
| Content Management | 1 |
| Helpers | 1 |
| Home Feed | 1 |
| Seed Data | 1 |
| Constants | 1 |
| Barrel Export | 1 |

### Dependencies
- Imports from `profile/selectors`, `opinion/selectors`, `news/selectors`
- **Critical for:** Forum pages, feed rendering, membership management

---

## 3. **LISTS** (7 files)
**Purpose:** List domain model, metadata, and content hydration.

### Structure
```
lists/
├── repositories/
│   └── listRepository.js               [HIGH PRIORITY]
├── model/
│   ├── listLimits.js                   [HIGH PRIORITY]
│   ├── listFormatting.js               [HIGH PRIORITY]
│   └── linkLabels.js                   [HIGH PRIORITY]
└── contexts/
    └── UserListsContext.jsx            [HIGH PRIORITY - Context]
```

### Key Exported Functions
- **listRepository.js** (Data access)
  - `getListsOverview()` - All user lists with hydrated profiles & news
  - `findListById(id)` - Single list retrieval
  - `getFeaturedSources()` - Featured source profiles
  - Constants: `LISTS_OVERVIEW`, `LISTS_FEATURED_SOURCES`

- **listLimits.js** (Constraints)
  - `LIST_LIMITS` object:
    - `maxCount: 100` - Max lists per user
    - `titleMaxLength: 100`
    - `descriptionMaxLength: 500`
    - `newsMaxCount: 1000` - Max items in list

- **listFormatting.js** (Display)
  - `getListDisplayName(list, t)` - Localized list name with special handling for "Read Later"

- **linkLabels.js** (URL utilities)
  - `getLinkLabel(link)` - Extract readable label from link object
  - Extracts hostname, handles missing URLs gracefully

- **UserListsContext.jsx** (React context)
  - Manages user's personal lists state
  - Hydration and updates

### File Counts by Type
| Type | Count |
|------|-------|
| Repository | 1 |
| Model/Limits | 1 |
| Model/Formatting | 1 |
| Model/Utils | 1 |
| React Context | 1 |

### Dependencies
- Imports from `profile/selectors`, `news/selectors`, `mockData/lists`
- Uses `normalizers.hydrateProfileEntry()`, `normalizers.normalizeListShape()`

---

## 4. **HISTORY** (1 file)
**Purpose:** User interaction history across news, people, and sources.

### Structure
```
history/
└── repositories/
    └── historyRepository.js            [HIGH PRIORITY]
```

### Key Exported Functions
- `getHistoryNews()` - News from user history with hydrated profiles & comments
- `getHistoryPeople()` - Profiles user has interacted with
- `getHistorySources()` - Content sources in history
- Constants: `HISTORY_NEWS`, `HISTORY_PEOPLE`, `HISTORY_SOURCES`

### Implementation Pattern
- Hydrates entries with profile data
- Recursively hydrates nested comments and replies
- Exports both getter functions and cached constants

---

## 5. **EXPLORE** (1 file)
**Purpose:** Public discovery content and community voices.

### Structure
```
explore/
└── repositories/
    └── exploreRepository.js            [HIGH PRIORITY]
```

### Key Exported Functions
- `getExploreTabs()` - Available explore tabs configuration
- `getExploreTimelines()` - Timeline content for each tab
- `getExploreVoiceProfiles()` - Featured voice profiles
- `getCommunityVoices()` - Hydrated community voice data
- `getExploreParaTiTopTrends(limit)` - Top trending items

### Special Handling
- Resolves community voices to actual profiles via `getProfileByHandle()`
- Falls back to voice blueprint if profile not found

---

## 6. **SEARCH** (1 file)
**Purpose:** Search results aggregation across profiles and news.

### Structure
```
search/
└── repositories/
    └── searchRepository.js             [HIGH PRIORITY]
```

### Key Exported Functions
- `getSearchPeopleResults()` - Profile search results (hydrated)
- `getSearchSuggestionProfiles()` - Top 4 suggestions
- `getSearchNewsResults()` - News search results (hydrated)
- Constant: `SEARCH_PEOPLE_RESULTS`

### Hydration
- Merges mock data with real profile data via `getProfileByHandle()`
- Ensures avatar, display name consistency

---

## 7. **FOLLOWING** (1 file)
**Purpose:** User following relationships and recommendations.

### Structure
```
following/
└── repositories/
    └── followingRepository.js          [HIGH PRIORITY]
```

### Key Exported Functions
- `getFollowingProfiles()` - Profiles current user follows (hydrated)
- `getFollowingSuggestions()` - Recommended profiles to follow
- Constants: `FOLLOWING_PROFILES`, `FOLLOWING_SUGGESTIONS`

---

## 8. **NOTIFICATIONS** (1 file)
**Purpose:** Notification templates and payload resolution.

### Structure
```
notifications/
└── repositories/
    └── notificationRepository.js       [HIGH PRIORITY]
```

### Key Exported Functions
- `getNotificationNews()` - All notifications with resolved payloads
- `resolveNotificationPayload()` - Hydrate notification with referenced content
- Handles nested lookup: news → comment → reply

### Special Handling
- Resolves source references (news, comments, replies)
- Lazy payload construction for efficiency
- Navigation support for notification click-through

---

## Summary Statistics

| Feature | Files | Priority Type | Key Pattern |
|---------|-------|----------------|------------|
| **Feeds** | 4 | Routing + Repository | Feed resolution & scroll management |
| **Forums** | 8+ | Complex domain | Full CRUD + content management |
| **Lists** | 5 | Model + Repository | Limited domain, formatting focus |
| **History** | 1 | Simple repository | Aggregation + hydration |
| **Explore** | 1 | Simple repository | Public discovery + voices |
| **Search** | 1 | Simple repository | Results aggregation |
| **Following** | 1 | Simple repository | Relationships |
| **Notifications** | 1 | Complex resolution | Nested payload assembly |

---

## Documentation Priority Ranking for Tier 2

### **TIER 2 - PHASE 1** (Start here - 9 files)
1. **feedEntityRepository.js** - Cross-cutting entity resolution
2. **feedRouteService.js** - Route parsing contract
3. **useFeedRouteBridge.js** - Navigation hook
4. **forum/index.js** - Forum barrel exports
5. **forum/selectors.js** - Forum query API
6. **forum/mutations.js** - Forum state changes
7. **listRepository.js** - List data access
8. **notificationRepository.js** - Notification payload assembly
9. **exploreRepository.js** - Public content aggregation

### **TIER 2 - PHASE 2** (10 files)
- `forum/content.js` - Forum publication contract
- `forum/helpers.js` - Forum utilities
- `forum/homeFeed.js` - Forum feed composition
- `feedRouteScrollPolicy.js` - Scroll restoration contract
- `listLimits.js` - Domain constraints
- `listFormatting.js` - Formatting utilities
- `linkLabels.js` - URL parsing utilities
- `historyRepository.js` - History aggregation
- `searchRepository.js` - Search aggregation
- `followingRepository.js` - Relationship aggregation

### **TIER 2 - PHASE 3** (Support files)
- `forum/constants.js` - Forum constants (short)
- `forum/seed.js` - Mock data reference
- `UserListsContext.jsx` - React context
- Routing tests

---

## Cross-Feature Dependencies

```
┌─ feedEntityRepository (aggregates all)
│  ├─ imports forum/selectors
│  ├─ imports news/selectors
│  ├─ imports opinion/selectors
│  └─ imports history/repositories
│
├─ Forum (self-contained domain)
│  ├─ imports profile/selectors
│  ├─ imports opinion/selectors
│  └─ exports to feedEntityRepository
│
├─ Lists (self-contained domain)
│  └─ imports profile/selectors & news/selectors
│
└─ Search/History/Explore (simpler aggregators)
   └─ import profile/selectors & specific data
```

---

## Conventions Observed

1. **Data Access Pattern:** All repositories export both getter functions AND cached constants
2. **Hydration:** Profiles and news are hydrated at repository boundary, not in consumers
3. **Route Services:** Forums and feeds have dedicated routing modules for complex path handling
4. **Normalization:** Centralized in `forum/selectors` and `feedRouteService` (route token normalization)
5. **Barrel Exports:** Only forum uses explicit barrel export (`index.js`)
6. **Constants:** Separated into dedicated files only in forums (seed.js, constants.js)

---

## Notes for Documentation Writer

### For Each File Document:
1. **Purpose** - Single sentence domain responsibility
2. **Main Exports** - List with parameter types & return types
3. **Key Behaviors** - Special logic (normalization, hydration, validation)
4. **Usage Examples** - 2-3 typical call patterns
5. **Dependencies** - What it imports from repositories, mockData, utils
6. **Consumers** - Which interfaces/components use it
7. **Related Files** - Other feature files it interacts with

### Special Attention
- `feedEntityRepository.deriveRouteContext()` - **Must document the scope precedence** (forumOnly rule)
- `forum/selectors.js` - Route normalization is case/diacritic/URL-encoding sensitive
- `useFeedRouteBridge.js` - Scroll restoration timing is critical for UX
- `notificationRepository.js` - Nested entity resolution with fallbacks

