import { useEffect, useState } from "react";

const ACTION_ITEMS = [
  {
    key: "replies",
    label: "Responder",
    icon: "fa-regular fa-comment-dots",
    activeIcon: "fa-solid fa-comment-dots",
    interactive: true,
  },
  {
    key: "retweets",
    label: "Repostear",
    icon: "fa-regular fa-share-from-square",
    activeIcon: "fa-solid fa-share-from-square",
    interactive: true,
  },
  {
    key: "likes",
    label: "Me gusta",
    icon: "fa-regular fa-thumbs-up",
    activeIcon: "fa-solid fa-thumbs-up",
    interactive: true,
  },
  {
    key: "dislikes",
    label: "No me gusta",
    icon: "fa-regular fa-thumbs-down",
    activeIcon: "fa-solid fa-thumbs-down",
    interactive: true,
  },
  {
    key: "views",
    label: "Visualizaciones",
    icon: "fa-solid fa-chart-simple",
    activeIcon: "fa-solid fa-chart-simple",
    interactive: false,
  }
];

const TOGGLABLE_KEYS = new Set(["retweets", "likes", "dislikes"]);

const formatCount = (value = 0) => new Intl.NumberFormat("es-ES").format(value);

const actionListClass =
  "mt-2 grid max-w-xl grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-5";

const baseButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full border border-transparent bg-slate-800/60 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-brand-primary/40 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary";

export default function PostActions({ stats, onReply }) {
  const [interactions, setInteractions] = useState(() => ({
    likes: { active: false, count: stats?.likes ?? 0 },
    dislikes: { active: false, count: stats?.dislikes ?? 0 },
    retweets: { active: false, count: stats?.retweets ?? 0 },
  }));

  useEffect(() => {
    setInteractions({
      likes: { active: false, count: stats?.likes ?? 0 },
      dislikes: { active: false, count: stats?.dislikes ?? 0 },
      retweets: { active: false, count: stats?.retweets ?? 0 },
    });
  }, [stats?.likes, stats?.dislikes, stats?.retweets]);

  const toggleInteraction = (key) => {
    setInteractions((previous) => {
      if (key === "likes") {
        const nextActive = !previous.likes.active;
        const dislikeWasActive = previous.dislikes.active;

        return {
          ...previous,
          likes: {
            active: nextActive,
            count: Math.max(
              (previous.likes.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
          dislikes: dislikeWasActive && nextActive
            ? {
                active: false,
                count: Math.max((previous.dislikes.count ?? 0) - 1, 0),
              }
            : previous.dislikes,
        };
      }

      if (key === "dislikes") {
        const nextActive = !previous.dislikes.active;
        const likeWasActive = previous.likes.active;

        return {
          ...previous,
          dislikes: {
            active: nextActive,
            count: Math.max(
              (previous.dislikes.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
          likes: likeWasActive && nextActive
            ? {
                active: false,
                count: Math.max((previous.likes.count ?? 0) - 1, 0),
              }
            : previous.likes,
        };
      }

      if (key === "retweets") {
        const nextActive = !previous.retweets.active;

        return {
          ...previous,
          retweets: {
            active: nextActive,
            count: Math.max(
              (previous.retweets.count ?? 0) + (nextActive ? 1 : -1),
              0
            ),
          },
        };
      }

      return previous;
    });
  };

  return (
    <ul className={actionListClass}>
      {ACTION_ITEMS.map(({ key, label, icon, activeIcon, interactive }) => {
        const isTogglable = TOGGLABLE_KEYS.has(key) && interactive;
        const isReplyAction = key === "replies" && interactive;
        const state = interactions[key] ?? { active: false, count: stats?.[key] ?? 0 };
        const isActive = isTogglable ? state.active : false;
        const count = isTogglable ? state.count : stats?.[key] ?? 0;
        const iconClass = isActive ? activeIcon : icon;

        const handleClick = (event) => {
          if (!interactive) {
            return;
          }

          event.stopPropagation();
          if (isReplyAction) {
            onReply?.();
            return;
          }

          if (isTogglable) {
            toggleInteraction(key);
          }
        };

        return (
          <li key={key} className="flex">
            <button
              type="button"
              className={`${baseButtonClass} ${
                isActive ? "border-brand-primary/60 bg-brand-primary/20 text-brand-primary" : ""
              }`}
              aria-label={`${label} (${formatCount(count)})`}
              title={label}
              onClick={handleClick}
              aria-pressed={isTogglable ? isActive : undefined}
              aria-haspopup={isReplyAction ? "dialog" : undefined}
              data-action={key}
            >
              <i className={`${iconClass} text-base`} aria-hidden="true"></i>
              <span className="font-medium tabular-nums">{formatCount(count)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
