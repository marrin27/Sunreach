import { render, waitFor } from "@testing-library/react";

import { HOME_PATH } from "@/application/routing/paths";
import { HomeViewRouteStandalone } from "../HomeRoute";
import { listNewsPage } from "@/interfaces/Home/feature-data/home.api";

jest.mock("@/interfaces/Home/feature-data/home.api", () => ({
  __esModule: true,
  listNewsPage: jest.fn(),
  createNews: jest.fn(),
  createNewsComment: jest.fn(),
}));

jest.mock("@/application/appShell/context/AppShellContext", () => ({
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

jest.mock("@/application/routing/clientNavigation", () => ({
  useClientNavigate: () => jest.fn(),
  useClientLocation: () => ({ pathname: "/home", search: "", state: null }),
}));

jest.mock("@/layout/AppThreeColumnScreen", () => ({
  __esModule: true,
  default: ({ main }) => <>{main}</>,
}));

jest.mock("@/components/posts", () => ({
  POST_ITEM_TYPE: {
    news: "news",
  },
  PostItemList: () => null,
  NewsDetailPanel: () => null,
}));

jest.mock("@/components/posts/forumHome/ForumHomePostSection", () => () => null);
jest.mock("@/components/aside/AsideSearch", () => () => null);
jest.mock("@/components/aside/FeaturedSourcesPanel", () => () => null);
jest.mock("@/components/aside/TrendPanel", () => ({
  TrendPanel: () => null,
}));
jest.mock("@/components/modals/PostComposerModal", () => () => null);
jest.mock("@/components/bars/EntityFilterBar/EntityFilterBar", () => () => null);
jest.mock("@/components/bars/ContextNoticeBar", () => () => null);
jest.mock("@/components/menus/TabsNav", () => ({
  TabsNav: () => null,
}));
jest.mock("@/components/menus/NavigationSidebar", () => ({
  NavigationSidebar: () => null,
}));

describe("HomeViewRouteStandalone", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    listNewsPage.mockResolvedValue({ items: [], nextCursor: null, hasMore: false });
  });

  it("mounts Home and requests the users post", async () => {
    render(<HomeViewRouteStandalone pathname={HOME_PATH} />);

    await waitFor(() => {
      expect(listNewsPage).toHaveBeenCalledWith({
        source: "users",
        types: ["news"],
        limit: 50,
      });
    });
  });
});
