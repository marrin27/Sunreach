import app from "./core/app";
import nav from "./navigation/nav";
import aside from "./navigation/aside";
import settings from "./core/settings";
import common from "./core/common";
import tabs from "./core/tabs";
import lists from "./views/lists";
import profile from "./profile/profile";
import secondaryMenu from "./navigation/secondaryMenu";
import explore from "./explore/explore";
import history from "./views/history";
import notifications from "./views/notifications";
import post from "./posts/post";
import search from "./search/search";
import forum from "./forums/forum";
import forums from "./forums/forums";
import time from "./core/time";
import buttons from "./core/buttons";
import messages from "./core/messages";
import aria from "./core/aria";
import modals from "./modals/modals";
import composer from "./posts/composer";
import months from "./core/months";
import login from "./core/login";
import signup from "./core/signup";
import ui from "./core/ui";
import media from "./posts/media";
import reputation from "./posts/reputation";
import comments from "./posts/comments";
import following from "./profile/following";
import home from "./views/home";
import trends from "./explore/trends";
import notFound from "./core/notFound";

/**
 * English locale dictionary assembled from namespace modules.
 *
 * @type {Record<string, Object|string>}
 */
const localeEn = {
  app,
  nav,
  aside,
  settings,
  common,
  tabs,
  lists,
  profile,
  secondaryMenu,
  explore,
  history,
  notifications,
  post,
  post: post,
  timeline: post,
  search,
  forum,
  forums,
  time,
  buttons,
  messages,
  aria,
  modals,
  composer,
  months,
  login,
  signup,
  ui,
  media,
  reputation,
  comments,
  following,
  home,
  trends,
  notFound,
};

export default localeEn;
