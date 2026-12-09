# Tunable constants

Edit these files to adapt the app. Nothing else needs to change.

| File | What it controls |
| --- | --- |
| `pagination.config.js` | Page sizes requested from the backend (feeds, comments, replies, history, search, notifications...) and the prefetch distance. |
| `rendering.config.js` | Maximum items rendered per screen and text truncation. |
| `timing.config.js` | Durations: toasts, deep-link highlight, scroll restore, transient feedback. |
| `env.js` | Public environment variables (`VITE_API_URL`, `VITE_DEFAULT_LANGUAGE`). |

Other limits are validation rules tied to one feature and stay next to it:

| File | What it controls |
| --- | --- |
| `features/user/model/userLimits.js` | Profile field lengths. |
| `features/lists/model/listLimits.js` | List name and description lengths. |
| `features/search/config/searchLimits.js` | Search input length. |
| `components/modals/PostComposerModal/config/postComposerConfig.js` | Composer text, media and poll limits. |

The backend has its own equivalents in `app/core/tuning.py` and `.env`.
