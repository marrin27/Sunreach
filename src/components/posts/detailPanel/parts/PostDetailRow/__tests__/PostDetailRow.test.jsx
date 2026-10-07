import { render } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import PostDetailRow from "../PostDetailRow";

const mockSecondaryMenu = jest.fn(() => null);
const mockPostItemActions = jest.fn(() => null);
const mockBuildPostItemActions = jest.fn(() => []);

jest.mock("@/components/posts/postPage/parts/PostItemSecondaryMenu/PostItemSecondaryMenu", () => ({
  __esModule: true,
  default: (props) => {
    mockSecondaryMenu(props);
    return null;
  },
}));

jest.mock("@/components/posts/actions/PostItemActionsBar", () => ({
  __esModule: true,
  default: (props) => {
    mockPostItemActions(props);
    return null;
  },
}));

jest.mock("@/components/posts/actions/actionsFactory", () => ({
  buildPostItemActions: (...args) => mockBuildPostItemActions(...args),
}));

const news = {
  id: "detail-row-1",
  displayName: "Detail Author",
  handle: "@detail",
  publishedAt: "2026-01-20T10:00:00.000Z",
  text: "Detail text",
  pageCount: 0,
  stats: { replies: 1, retweets: 0, likes: 2, dislikes: 0, views: 9 },
  attachments: { links: [] },
};

const opinion = {
  id: "opinion-row-1",
  displayName: "Opinion Author",
  handle: "@opinion-author",
  publishedAt: "2026-01-20T10:00:00.000Z",
  text: "Opinion text",
  pageCount: 0,
  stats: { replies: 1, retweets: 0, likes: 2, dislikes: 0, views: 9 },
  attachments: { links: [] },
};

const baseProps = {
  buildInlineMediaItems: () => [],
  mediaPlaybackState: {},
  onMediaPlaybackStateChange: jest.fn(),
  contributionShortcutProps: {},
  contentComponentProps: {},
  handleOpenReplyModal: jest.fn(),
  onOpenContributionSection: jest.fn(),
  onOpenProfile: jest.fn(),
};

const renderRow = (props) =>
  render(
    <I18nProvider>
      <PostDetailRow {...baseProps} {...props} />
    </I18nProvider>
  );

describe("PostDetailRow options menu", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders no menu at all when showMenu is false", () => {
    renderRow({ news, showMenu: false });

    expect(mockSecondaryMenu).not.toHaveBeenCalled();
  });

  it("renders the menu when showMenu is true", () => {
    renderRow({ news, showMenu: true });

    expect(mockSecondaryMenu).toHaveBeenCalledWith(
      expect.objectContaining({ type: "news" })
    );
  });

  it("labels the menu with the entity type", () => {
    renderRow({ news: opinion, entityType: "opinion", showMenu: true });

    expect(mockSecondaryMenu).toHaveBeenCalledWith(
      expect.objectContaining({ type: "opinion" })
    );
  });
});

describe("PostDetailRow action list", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("builds the action list from the resolved entity type, not a hardcoded one", () => {
    renderRow({ news: opinion, entityType: "opinion", showActions: true });

    expect(mockBuildPostItemActions).toHaveBeenCalledWith("opinion");
  });

  it("builds the news action list for a news row", () => {
    renderRow({ news, entityType: "news", showActions: true });

    expect(mockBuildPostItemActions).toHaveBeenCalledWith("news");
  });

  it("does not build an action list when the row shows no actions", () => {
    renderRow({ news, showActions: false });

    expect(mockBuildPostItemActions).not.toHaveBeenCalled();
    expect(mockPostItemActions).not.toHaveBeenCalled();
  });

  it("forwards the reaction mutations to the action bar", () => {
    const onVotePostItem = jest.fn();
    const onDeletePostItemVote = jest.fn();
    const onRepostPostItem = jest.fn();

    renderRow({
      news,
      showActions: true,
      onVotePostItem,
      onDeletePostItemVote,
      onRepostPostItem,
    });

    const props = mockPostItemActions.mock.calls[0][0];

    expect(props.onVotePostItem).toBe(onVotePostItem);
    expect(props.onDeletePostItemVote).toBe(onDeletePostItemVote);
    expect(props.onRepostPostItem).toBe(onRepostPostItem);
  });

  it("accepts a custom action list factory", () => {
    const buildActions = jest.fn(() => []);

    renderRow({ news, showActions: true, buildActions });

    expect(buildActions).toHaveBeenCalledWith("news");
    expect(mockBuildPostItemActions).not.toHaveBeenCalled();
  });
});

describe("PostDetailRow page metadata", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders no page total for a single-page post", () => {
    const { container } = renderRow({ news, pageCount: undefined, showPageLabel: false });

    expect(container.textContent).not.toContain("pages");
  });

  it("renders the shared page total when no ordinal is shown", () => {
    const { container } = renderRow({
      news: { ...news, pageCount: 2 },
      showPageLabel: false,
    });

    expect(container.textContent).toContain("3 pages");
  });

  it("suppresses the total when the row carries its own ordinal", () => {
    const { container } = renderRow({
      news: { ...news, pageCount: 2 },
      ordinal: 3,
      showPageLabel: true,
    });

    expect(container.textContent).toContain("Page 3");
    expect(container.textContent).not.toContain("3 pages");
  });

  it("defaults to page 1 for the primary row", () => {
    const { container } = renderRow({ news, showPageLabel: true });

    expect(container.textContent).toContain("Page 1");
  });
});

describe("PostDetailRow reputation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("does not derive reputation for a page row even when asked", () => {
    const { container } = renderRow({
      news: { ...news, isPage: true },
      showReputation: true,
    });

    expect(container.textContent).not.toContain("Reputation");
  });
});
