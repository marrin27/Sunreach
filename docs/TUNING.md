# Tunable constants (frontend)

Edit the files in `src/config/` to adapt the app. Nothing else needs to change.

| File | What it controls |
| --- | --- |
| `src/config/pagination.config.js` | Page sizes requested from the backend (feeds, comments, replies, history, search, notifications...) and the prefetch distance. |
| `src/config/rendering.config.js` | Maximum items rendered per screen and text truncation. |
| `src/config/timing.config.js` | Durations: toasts, deep-link highlight, scroll restore, transient feedback. |
| `src/config/env.js` | Public environment variables (`VITE_API_URL`, `VITE_DEFAULT_LANGUAGE`). |

Other limits are validation rules tied to one feature and stay next to it:

| File | What it controls |
| --- | --- |
| `src/features/user/model/userLimits.js` | Profile field lengths. |
| `src/features/lists/model/listLimits.js` | List name and description lengths. |
| `src/features/search/config/searchLimits.js` | Search input length. |
| `src/components/modals/PostComposerModal/config/postComposerConfig.js` | Composer text, media and poll limits. |

The backend has its own equivalents in [`app/core/tuning.py`](https://github.com/marrin27/SunreachBackend/blob/main/app/core/tuning.py) and `.env` (see the backend [`docs/TUNING.md`](https://github.com/marrin27/SunreachBackend/blob/main/docs/TUNING.md)).
