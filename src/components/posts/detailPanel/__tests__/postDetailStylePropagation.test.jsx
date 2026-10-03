import { render } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import PostDetailPanel from "../PostDetailPanel";
import PostDetailContentComposer from "../parts/PostDetailContentComposer/PostDetailContentComposer";
import { buildOpinionPostItem } from "@/components/posts/opinion/opinionPostAdapter";
import buildOpinionDetailConfig from "@/components/posts/opinion/detailPanel/opinionDetailConfig";

const mockPostDetailContentComposer = jest.fn(() => null);
const mockPostDetailRow = jest.fn(() => null);

jest.mock("../parts/PostDetailContentComposer/PostDetailContentComposer", () => {
  const actual = jest.requireActual("../parts/PostDetailContentComposer/PostDetailContentComposer");
  return {
    __esModule: true,
    ...actual,
    default: (props) => {
      mockPostDetailContentComposer(props);
      return actual.default(props);
    },
  };
});

jest.mock("../parts/PostDetailRow/PostDetailRow", () => ({
  __esModule: true,
  default: (props) => mockPostDetailRow(props),
}));

jest.mock("../parts/PostDetailContentBlock/PostDetailContentBlock", () => ({
  __esModule: true,
  default: ({ renderMiniHeader }) => renderMiniHeader({ id: "opinion-detail-contract" }, {}),
}));

jest.mock("../parts/PostDetailBody/PostDetailBody", () => ({
  __esModule: true,
  default: ({ newsBlock }) => newsBlock,
}));

jest.mock("../parts/PostDetailConversationHeader/PostDetailConversationHeader", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailCommentComposer/PostDetailCommentComposer", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailPagesList/PostDetailPagesList", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../hooks/usePostDetailController", () => ({
  usePostDetailController: () => ({
    state: {
      currentNews: { id: "opinion-detail-contract" },
      contributionIntent: null,
      contributionAttachments: [],
      contributionError: null,
      isAddingContributionLink: false,
      contributionLinkDraft: null,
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
      setContributionIntent: jest.fn(),
      handleContributionFilesSelected: jest.fn(),
      handleContributionLinkToggle: jest.fn(),
      handleContributionMediaRemove: jest.fn(),
      handleContributionLinkRemove: jest.fn(),
      setContributionLinkDraft: jest.fn(),
      handleContributionLinkConfirm: jest.fn(),
    },
    derived: {
      contributionShortcutProps: {},
      contributionIntentOptions: [],
      preparedComments: [],
      newsPages: [],
      buildDetailInlineMediaItems: () => [],
      isContributionMode: false,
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

jest.mock("@/components/posts/shared/context/PostProfileContext", () => ({
  __esModule: true,
  PostProfileProvider: ({ children }) => children,
  usePostProfileAction: () => jest.fn(),
}));

jest.mock("@/components/posts/comments/context/PostThreadContext", () => ({
  PostThreadProvider: ({ children }) => children,
}));

jest.mock("@/features/user/repositories", () => ({
  getCurrentUser: () => null,
  getUserByHandle: () => ({ id: "user-1", displayName: "Mock User", handle: "mockuser" }),
  getUserByIdOrHandle: () => null,
}));

jest.mock("../../comments/parts/PostCommentActionButton/PostCommentActionButton", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../../media/PostMediaViewer", () => ({
  PostMediaViewer: () => null,
}));

jest.mock("../../../menus/NavigationSidebar", () => ({
  NavigationSidebar: () => null,
}));

jest.mock("@/layout/AppThreeColumnScreen", () => () => null);

jest.mock("@/components/menus/NavigationSidebar/context/SidebarActionsContext", () => ({
  SidebarActionsProvider: ({ children }) => children,
}));

jest.mock("../parts/PostDetailHeader/PostDetailHeader", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailMeta/PostDetailMeta", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailFooter/PostDetailFooter", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailContributionToolbar/PostDetailContributionToolbar", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../parts/PostDetailAside/PostDetailAside", () => ({
  __esModule: true,
  default: () => null,
}));

const opinion = {
  id: "opinion-detail-contract",
  status: "open",
  participantCount: 1,
  format: "text",
  publishedAt: "2026-09-11T10:00:00.000Z",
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
  resolvedNews: buildOpinionPostItem(opinion),
  isCompact: false,
  mergedContentComponentProps: { showActions: false },
  resolvedShowReputation: false,
  resolvedShowPageLabel: false,
  entityType: "opinion",
  resolvedAllowContribution: false,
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
  isContributionMode: false,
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
  contributionShortcutProps: {},
  handleOpenReplyModal: jest.fn(),
  currentUserAvatarUrl: "",
  currentUserInitials: "",
  inlineComposerRef: { current: null },
  inlineCommentValue: "",
  setInlineCommentValue: jest.fn(),
  composerPlaceholder: "",
  composerAriaLabel: "",
  renderContributionToolbar: () => null,
  isComposerSubmitDisabled: false,
  handleInlineCommentSubmit: jest.fn(),
  composerSubmitLabel: "",
  onConversationModeToggle: jest.fn(),
  onCommentOrderChange: jest.fn(),
  onOpenContributionSection: jest.fn(),
};

describe("opinion detail style propagation", () => {
  beforeEach(() => {
    mockPostDetailContentComposer.mockClear();
    mockPostDetailRow.mockClear();
  });

  it("passes the shared classes from PostDetailPanel to PostDetailContentComposer", () => {
    render(
      <I18nProvider>
        <PostDetailPanel
          item={opinion}
          config={opinionConfig}
          disableRouteShell
          hideHeader
          hideConversation
          disableInlineMediaViewer
          showReputation={false}
          allowContribution={false}
          showPageLabel={false}
        />
      </I18nProvider>
    );

    const props = mockPostDetailContentComposer.mock.calls[0][0];
    expect(props.entityType).toBe("opinion");
  });

  it("forwards the resolved entity type so the row picks the right action list", () => {
    render(
      <I18nProvider>
        <PostDetailContentComposer {...composerProps} entityType="opinion" />
      </I18nProvider>
    );

    const props = mockPostDetailRow.mock.calls[0][0];

    expect(props.entityType).toBe("opinion");
  });

  it("no longer threads header/avatar classes through the composer", () => {
    render(
      <I18nProvider>
        <PostDetailContentComposer {...composerProps} />
      </I18nProvider>
    );

    const props = mockPostDetailRow.mock.calls[0][0];

    // The row resolves its own class contract from `postViewStyles`, so the
    // composer must not carry CSS down the tree any more.
    expect(props).not.toHaveProperty("headerClasses");
    expect(props).not.toHaveProperty("avatarClasses");
  });
});
