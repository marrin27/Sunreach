import { render } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import FeedDetailPanel from "../FeedDetailPanel";
import FeedDetailContentComposer from "../parts/FeedDetailContentComposer/FeedDetailContentComposer";
import { buildOpinionFeedItem } from "@/components/feeds/opinion/opinionFeedAdapter";
import buildOpinionDetailConfig from "@/components/feeds/opinion/detailPanel/opinionDetailConfig";
import {
  avatarClasses,
  headerClasses,
} from "@/components/feeds/feedCard/feedStyleContract";

const mockFeedDetailContentComposer = jest.fn(() => null);
const mockFeedDetailSection = jest.fn(() => null);

jest.mock("../parts/FeedDetailContentComposer/FeedDetailContentComposer", () => {
  const actual = jest.requireActual("../parts/FeedDetailContentComposer/FeedDetailContentComposer");
  return {
    __esModule: true,
    ...actual,
    default: (props) => {
      mockFeedDetailContentComposer(props);
      return actual.default(props);
    },
  };
});

jest.mock("../parts/FeedDetailSection/FeedDetailSection", () => ({
  __esModule: true,
  default: (props) => mockFeedDetailSection(props),
}));

jest.mock("../parts/FeedDetailPrimaryNewsBlock/FeedDetailPrimaryNewsBlock", () => ({
  __esModule: true,
  default: ({ renderMiniHeader }) => renderMiniHeader({ id: "opinion-detail-contract" }, {}),
}));

jest.mock("../parts/FeedDetailBody/FeedDetailBody", () => ({
  __esModule: true,
  default: ({ newsBlock }) => newsBlock,
}));

jest.mock("../parts/FeedDetailConversationHeader/FeedDetailConversationHeader", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailCommentComposer/FeedDetailCommentComposer", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailPagesList/FeedDetailPagesList", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../hooks/useFeedDetailController", () => ({
  useFeedDetailController: () => ({
    state: {
      currentNews: { id: "opinion-detail-contract" },
      discussionIntent: null,
      discussionAttachments: [],
      discussionError: null,
      isAddingDiscussionLink: false,
      discussionLinkDraft: null,
      threadNotice: null,
      isThreadNoticeDocked: false,
      inlineViewerState: { isOpen: false, mediaItems: [], activeIndex: 0, item: null, showComments: false },
      isReplyModalOpen: false,
      conversationMode: "comments",
      commentOrder: "recientes",
      inlineCommentValue: "",
      mediaPlaybackState: {},
    },
    actions: {
      handleBackClick: jest.fn(),
      handleOpenReplyModal: jest.fn(),
      handleThreadNoticeDismiss: jest.fn(),
      setActiveItemRef: jest.fn(),
      handleInlineMediaClick: jest.fn(),
      updateInlineViewerMediaPlaybackState: jest.fn(),
      handleInlineCommentSubmit: jest.fn(),
      handleConversationModeToggle: jest.fn(),
      handleCommentOrderChange: jest.fn(),
      handleOpenContributionSection: jest.fn(),
      handleCloseReplyModal: jest.fn(),
      handleReplySubmit: jest.fn(),
      setInlineCommentValue: jest.fn(),
      setDiscussionIntent: jest.fn(),
      handleDiscussionFilesSelected: jest.fn(),
      handleDiscussionLinkToggle: jest.fn(),
      handleDiscussionMediaRemove: jest.fn(),
      handleDiscussionLinkRemove: jest.fn(),
      setDiscussionLinkDraft: jest.fn(),
      handleDiscussionLinkConfirm: jest.fn(),
    },
    derived: {
      discussionShortcutProps: {},
      discussionIntentOptions: [],
      preparedComments: [],
      newsPages: [],
      buildDetailInlineMediaItems: () => [],
      isDiscussionMode: false,
      currentUserAvatarUrl: "",
      currentUserInitials: "",
      composerPlaceholder: "",
      composerAriaLabel: "",
      composerSubmitLabel: "",
      isComposerSubmitDisabled: false,
      commentThreadContextValue: {},
    },
    refs: {
      containerRef: { current: null },
      scrollRef: { current: null },
      threadNoticeBarRef: { current: null },
      parentCommentsPaginationSentinelRef: { current: null },
      repliesPaginationSentinelRef: { current: null },
      inlineComposerRef: { current: null },
      handleThreadNoticeVisuals: jest.fn(),
    },
  }),
}));

jest.mock("@/application/appShell/context/AppShellContext", () => ({
  useAppShell: () => ({
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
    onSubmitGlobalSearch: jest.fn(),
  }),
}));

jest.mock("@/components/feeds/profileActions/NewsProfileContext", () => ({
  NewsProfileProvider: ({ children }) => children,
  useNewsProfileAction: () => jest.fn(),
}));

jest.mock("@/components/feeds/comments/context/FeedThreadContext", () => ({
  FeedThreadProvider: ({ children }) => children,
}));

jest.mock("@/features/user/repositories", () => ({
  getCurrentUser: () => null,
}));

jest.mock("../../comments/parts/FeedCommentActionButton/FeedCommentActionButton", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../../media/FeedMediaViewer", () => ({
  FeedMediaViewer: () => null,
}));

jest.mock("../../../menus/NavigationSidebar", () => ({
  NavigationSidebar: () => null,
}));

jest.mock("@/layout/AppThreeColumnScreen", () => () => null);

jest.mock("@/components/menus/NavigationSidebar/context/SidebarActionsContext", () => ({
  SidebarActionsProvider: ({ children }) => children,
}));

jest.mock("../parts/FeedDetailHeader/FeedDetailHeader", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailMeta/FeedDetailMeta", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailFooter/FeedDetailFooter", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailDiscussionToolbar/FeedDetailDiscussionToolbar", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/FeedDetailAside/FeedDetailAside", () => ({
  __esModule: true,
  default: () => null,
}));

const opinion = {
  id: "opinion-detail-contract",
  status: "open",
  participantCount: 1,
  format: "text",
  newsedAt: "2026-09-11T10:00:00.000Z",
  context: "Opinion detail contract",
  createdBy: {
    id: "author-1",
    displayName: "Opinion Author",
    handle: "@opinion-author",
    avatarUrl: "",
  },
  stats: { comments: 0, reactions: 0, reposts: 0, views: 0 },
  media: [],
  attachments: { media: [], links: [] },
  poll: {
    options: [{ id: "yes", text: "Yes", votes: 1 }],
    endsAt: null,
    allowMultiple: false,
  },
};

const opinionConfig = buildOpinionDetailConfig({
  panelTitle: "Opinion detail",
  statusRow: <span>Open</span>,
  shouldUseStanceMode: false,
  isPoll: false,
  isAma: false,
  renderComposerExtras: null,
  replyModalProps: null,
  renderAfterNews: null,
  contentComponentProps: {},
});

const composerProps = {
  scrollRef: { current: null },
      currentNews: { id: "opinion-detail-contract" },
  resolvedNews: buildOpinionFeedItem(opinion),
  isCompact: false,
  mergedContentComponentProps: { showActions: false },
  resolvedShowReputation: false,
  resolvedShowPageLabel: false,
  headerClasses,
  avatarClasses,
  resolvedAllowDiscussion: false,
  resolvedHideConversation: true,
  resolvedCommentComposerExtras: null,
  resolvedRenderAfterNews: null,
  preparedComments: [],
  parentCommentsPaginationSentinelRef: { current: null },
  repliesPaginationSentinelRef: { current: null },
  commentThreadVisibilityProps: {},
  threadNotice: null,
  onDismissThreadNotice: jest.fn(),
  onThreadNoticeVisuals: jest.fn(),
  isDiscussionMode: false,
  conversationMode: "comments",
  commentOrder: "recientes",
  newsPages: [],
  isActiveNews: false,
  isActivePage: () => false,
  setActiveItemRef: jest.fn(),
  onOpenProfile: jest.fn(),
  onMiniMediaSelect: jest.fn(),
  buildInlineMediaItems: () => [],
  mediaPlaybackState: {},
  onMediaPlaybackStateChange: jest.fn(),
  discussionShortcutProps: {},
  handleOpenReplyModal: jest.fn(),
  currentUserAvatarUrl: "",
  currentUserInitials: "",
  inlineComposerRef: { current: null },
  inlineCommentValue: "",
  setInlineCommentValue: jest.fn(),
  composerPlaceholder: "",
  composerAriaLabel: "",
  renderDiscussionToolbar: () => null,
  isComposerSubmitDisabled: false,
  handleInlineCommentSubmit: jest.fn(),
  composerSubmitLabel: "",
  onConversationModeToggle: jest.fn(),
  onCommentOrderChange: jest.fn(),
  onOpenContributionSection: jest.fn(),
};

describe("opinion detail style propagation", () => {
  beforeEach(() => {
    mockFeedDetailContentComposer.mockClear();
    mockFeedDetailSection.mockClear();
  });

  it("passes the shared classes from FeedDetailPanel to FeedDetailContentComposer", () => {
    render(
      <I18nProvider>
        <FeedDetailPanel
          item={opinion}
          config={opinionConfig}
          disableRouteShell
          hideHeader
          hideConversation
          disableInlineMediaViewer
          showReputation={false}
          allowDiscussion={false}
          showPageLabel={false}
        />
      </I18nProvider>
    );

    const props = mockFeedDetailContentComposer.mock.calls[0][0];
    expect(props.headerClasses).toBe(headerClasses);
    expect(props.avatarClasses).toBe(avatarClasses);
  });

  it("passes the shared classes from FeedDetailContentComposer to FeedDetailSection", () => {
    render(
      <I18nProvider>
        <FeedDetailContentComposer {...composerProps} />
      </I18nProvider>
    );

    const props = mockFeedDetailSection.mock.calls[0][0];
    expect(props.headerClasses).toBe(headerClasses);
    expect(props.avatarClasses).toBe(avatarClasses);
  });
});
