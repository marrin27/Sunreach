# features/forums/repositories

Public repository for the Forums feature domain.

This folder intentionally lives outside `interfaces/Forums` because Forums is
not only one screen. Its data and actions are consumed by Home, Next routes,
global navigation, and feed entity resolution.

External consumers should import from `@/features/forums/repositories`. Internal
files such as `selectors.js`, `mutations.js`, `content.js`, `seed.js`,
`helpers.js`, and `homeFeed.js` are implementation details of the simulated
Forums backend.

The repository owns:
- Hydrated forum records backed by real profile handles.
- Forum membership and moderation mutations.
- Forum-scoped news, opinions, and official communications.
- Home-feed projections for the current user's joined forums.

Keep new forum data reflected here before exposing it from UI code. This keeps
mock backend contracts consistent across views and prevents interfaces from
inventing unmanaged entities.
