import { render } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import FeedItemBody from "../parts/FeedItemBody/FeedItemBody";
import FeedDetailSection from "../../detailPanel/parts/FeedDetailSection/FeedDetailSection";

const mockFeedItemMediaGrid = jest.fn(() => null);
const mockFeedItemActions = jest.fn(() => null);
const mockBuildFeedItemActions = jest.fn(() => []);
const mockFeedItemLinkPreviews = jest.fn(() => null);
const mockFeedCommunityNote = jest.fn(() => null);
const mockGetCurrentUser = jest.fn(() => null);
const mockGetReputationState = jest.fn(() => null);
const mockFeedItemHeader = jest.fn(() => null);
const mockFeedItemSecondaryMenu = jest.fn(() => null);
const mockRenderFeedAvatar = jest.fn(() => null);
const mockGetUserByHandle = jest.fn(() => null);
const mockFormatAbsoluteTime = jest.fn(() => "absolute");
const mockFormatRelativeTime = jest.fn(() => "relative");
const mockResolveNewsedAt = jest.fn((news) => news.newsedAt);
const mockNewsReputationBadge = jest.fn(() => null);

jest.mock("@/components/posts/feedCard/parts/FeedItemMediaGrid/FeedItemMediaGrid", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedItemMediaGrid(props);
    return null;
  },
}));

jest.mock("@/components/posts/actions/FeedItemActionsBar", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedItemActions(props);
    return null;
  },
}));

jest.mock("@/components/posts/actions/actionsFactory", () => ({
  buildFeedItemActions: (...args) => mockBuildFeedItemActions(...args),
}));

jest.mock("@/components/posts/feedCard/parts/FeedItemLinkPreviews/FeedItemLinkPreviews", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedItemLinkPreviews(props);
    return null;
  },
}));

jest.mock("@/components/posts/shared/FeedCommunityNote", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedCommunityNote(props);
    return null;
  },
}));

jest.mock("@/features/user/repositories", () => ({
  getCurrentUser: (...args) => mockGetCurrentUser(...args),
}));

jest.mock("@/components/posts/news/reputationState", () => ({
  getReputationState: (...args) => mockGetReputationState(...args),
}));

jest.mock("@/components/posts/feedCard/parts/FeedItemHeader/FeedItemHeader", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedItemHeader(props);
    return null;
  },
}));

jest.mock("@/components/posts/feedCard/parts/FeedItemSecondaryMenu/FeedItemSecondaryMenu", () => ({
  __esModule: true,
  default: (props) => {
    mockFeedItemSecondaryMenu(props);
    return null;
  },
}));

jest.mock("@/components/posts/shared/avatar/renderFeedAvatar", () => ({
  renderFeedAvatar: (...args) => mockRenderFeedAvatar(...args),
}));

jest.mock("@/features/user/repositories/selectors", () => ({
  getUserByHandle: (...args) => mockGetUserByHandle(...args),
}));

jest.mock("@/utils/date", () => ({
  formatAbsoluteTime: (...args) => mockFormatAbsoluteTime(...args),
  formatRelativeTime: (...args) => mockFormatRelativeTime(...args),
}));

jest.mock("@/contracts/dateContract", () => ({
  resolveNewsedAt: (...args) => mockResolveNewsedAt(...args),
}));

jest.mock("@/components/posts/news/NewsReputationBadge", () => ({
  __esModule: true,
  default: (props) => {
    mockNewsReputationBadge(props);
    return null;
  },
}));

const mediaClasses = {
  container: "media",
  containerGrid: "mediaGridContainer",
  singleMedia: "mediaButton singleMedia",
  singleMediaButton: "mediaButton singleMedia",
  mediaGrid: "mediaGrid",
  mediaGridItem: "mediaGridItem",
  mediaGridButton: "mediaButton mediaGridButton",
  mediaGridCountClass: (count) => `mediaGridCount${count}`,
};

const normalizedMediaItems = [
  {
    id: "video-1",
    url: "https://cdn.example.com/video.mp4",
    type: "video",
    alt: "Card video",
  },
];

const mediaPlaybackState = {
  "video-1": { time: 8, isPlaying: false },
};

const renderWithI18n = (node) => render(<I18nProvider>{node}</I18nProvider>);

describe("shared media grid caller propagation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("passes playback state and callbacks from FeedItemBody to the shared grid", () => {
    const handleMediaClick = jest.fn();
    const onMediaPlaybackStateChange = jest.fn();
    const styles = {
      body: "body",
      bodyText: "bodyText",
      actionsRow: "actionsRow",
      mediaClasses,
    };

    renderWithI18n(
      <FeedItemBody
        item={{ id: "news-1", stats: {} }}
        feedItem={{ id: "news-1", author: { handle: "@author" } }}
        bodyText="Body"
        links={[]}
        normalizedMediaItems={normalizedMediaItems}
        styles={styles}
        config={{ renderBodyExtras: () => null }}
        mappedItem={{ id: "news-1", stats: {} }}
        isInteractive
        handleMediaClick={handleMediaClick}
        handleContributionShortcut={jest.fn()}
        mediaPlaybackState={mediaPlaybackState}
        onMediaPlaybackStateChange={onMediaPlaybackStateChange}
        onOpenCommunityContribution={jest.fn()}
        onEditNews={jest.fn()}
        onVoteFeedItem={jest.fn()}
        onDeleteFeedItemVote={jest.fn()}
        onRepostFeedItem={jest.fn()}
      />
    );

    const props = mockFeedItemMediaGrid.mock.calls[0][0];

    expect(props).toEqual(
      expect.objectContaining({
        mediaItems: normalizedMediaItems,
        onMediaSelect: handleMediaClick,
        classes: mediaClasses,
        imageAriaLabel: "Open enlarged image",
        mediaPlaybackState,
        onMediaPlaybackStateChange,
        controlsVariant: "full",
      })
    );
    expect(props).not.toHaveProperty("renderVideo");
    expect(props.getItemKey(normalizedMediaItems[0], 0)).toBe("video-1");
  });

  it("passes detail classes, controls, playback state, and item selection to the shared grid", () => {
    const detailMediaItems = [
      { id: "detail-image", url: "https://cdn.example.com/image.jpg", type: "image" },
      { id: "detail-video", url: "https://cdn.example.com/video.mp4", type: "video" },
    ];
    const onMediaSelect = jest.fn();
    const onMediaPlaybackStateChange = jest.fn();
    const headerClasses = { container: "detailHeader" };
    const avatarClasses = { avatarClassName: "detailAvatar" };

    renderWithI18n(
      <FeedDetailSection
        news={{
          id: "detail-news",
          displayName: "Detail Author",
          handle: "@detail",
          newsedAt: "2026-01-20T10:00:00.000Z",
          text: "Detail text",
          pageCount: 0,
          stats: {},
          attachments: { links: [] },
        }}
        buildInlineMediaItems={() => detailMediaItems}
        onMediaSelect={onMediaSelect}
        mediaPlaybackState={mediaPlaybackState}
        onMediaPlaybackStateChange={onMediaPlaybackStateChange}
        isCompact
        contributionShortcutProps={{}}
        mergedContentComponentProps={{}}
        handleOpenReplyModal={jest.fn()}
        onOpenContributionSection={jest.fn()}
        onOpenProfile={jest.fn()}
        showActions={false}
        showReputation={false}
        showMenu={false}
        headerClasses={headerClasses}
        avatarClasses={avatarClasses}
      />
    );

    const props = mockFeedItemMediaGrid.mock.calls[0][0];

    expect(props).toEqual(
      expect.objectContaining({
        mediaItems: detailMediaItems,
        classes: expect.objectContaining({
          container: "miniMedia",
          singleMedia: "miniMediaSingle",
          singleMediaButton: "miniMediaButton miniMediaSingle",
          mediaGrid: "miniMediaGrid",
          mediaGridItem: "miniMediaItem",
          mediaGridButton: "miniMediaButton",
        }),
        mediaPlaybackState,
        onMediaPlaybackStateChange,
        controlsVariant: "label",
      })
    );

    const event = { stopPropagation: jest.fn() };
    props.onMediaSelect(event, 1);

    expect(onMediaSelect).toHaveBeenCalledWith(detailMediaItems[1]);
  });
});
