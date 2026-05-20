import { render, waitFor } from "@testing-library/react";

import { HOME_PATH } from "@/application/navigation/paths";
import { HomePageRouteStandalone } from "../HomePageRoute";
import { listNews } from "@/interfaces/Home/feature-data/home.api";

jest.mock("@/interfaces/Home/feature-data/home.api", () => ({
  __esModule: true,
  listNews: jest.fn(),
  createNews: jest.fn(),
  createNewsComment: jest.fn(),
}));

jest.mock("@/application/routeShell/context/AppShellContext", () => ({
  useAppShell: () => ({
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onOpenProfile: jest.fn(),
    onSubmitGlobalSearch: jest.fn(),
  }),
}));

jest.mock("@/application/state/usePageMemory", () => ({
  __esModule: true,
  default: () => ({
    memory: {},
    remember: jest.fn(),
    clear: jest.fn(),
  }),
}));

jest.mock("@/i18n/I18nContext", () => ({
  useI18n: () => ({
    t: (key, _params, fallback) => fallback ?? key,
  }),
}));

jest.mock("@/application/navigation/clientNavigation", () => ({
  useClientNavigate: () => jest.fn(),
  useClientLocation: () => ({ pathname: "/home", search: "", state: null }),
}));

jest.mock("@/layout/AppThreeColumnScreen", () => ({
  __esModule: true,
  default: ({ main }) => <>{main}</>,
}));

jest.mock("@/components/feeds", () => ({
  FEED_ITEM_TYPE: {
    news: "news",
  },
  FeedItemList: () => null,
  NewsDetailPanel: () => null,
}));

jest.mock("@/components/feeds/forumHome/ForumHomeFeedSection", () => () => null);
jest.mock("@/components/aside/AsideSearch", () => () => null);
jest.mock("@/components/aside/FeaturedSourcesPanel", () => () => null);
jest.mock("@/components/aside/TrendPanel", () => ({
  TrendPanel: () => null,
}));
jest.mock("@/components/modals/NewsComposerModal", () => () => null);
jest.mock("@/components/bars/EntityFilterBar/EntityFilterBar", () => () => null);
jest.mock("@/components/bars/ContextNoticeBar", () => () => null);
jest.mock("@/components/menus/TabsNav", () => ({
  TabsNav: () => null,
}));
jest.mock("@/components/menus/NavigationSidebar", () => ({
  NavigationSidebar: () => null,
}));

describe("HomePageRouteStandalone", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNews.mockResolvedValue([]);
  });

  it("mounts Home and requests the users feed", async () => {
    render(<HomePageRouteStandalone pathname={HOME_PATH} />);

    await waitFor(() => {
      expect(listNews).toHaveBeenCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
      });
    });
  });
});
