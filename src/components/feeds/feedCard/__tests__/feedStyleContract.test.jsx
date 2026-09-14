import { renderHook } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import {
  buildNewsFeedItem,
  createNewsCardConfig,
} from "@/components/feeds/news/newsFeedAdapter";
import {
  buildOpinionFeedItem,
  useOpinionCardConfig,
} from "@/components/feeds/opinion/opinionFeedAdapter";
import buildOpinionDetailConfig from "@/components/feeds/opinion/detailPanel/opinionDetailConfig";
import {
  avatarClasses,
  feedStyleContract,
  headerClasses,
} from "@/components/feeds/feedCard/feedStyleContract";

const translate = (_key, _vars, fallback) => fallback ?? "translated";

const news = {
  id: "news-contract",
  author: {
    displayName: "News Author",
    handle: "@news-author",
    avatarUrl: "",
  },
  newsedAt: "2026-09-11T10:00:00.000Z",
  text: "News text",
  media: [],
  attachments: { media: [], links: [] },
  stats: { comments: 0, reactions: 0, reposts: 0, views: 0 },
};

const opinion = {
  id: "opinion-contract",
  status: "open",
  participantCount: 1,
  format: "text",
  newsedAt: "2026-09-11T10:00:00.000Z",
  context: "Opinion text",
  createdBy: {
    id: "author-1",
    displayName: "Opinion Author",
    handle: "@opinion-author",
    avatarUrl: "",
  },
  stats: { comments: 0, reactions: 0, reposts: 0, views: 0 },
  poll: {
    options: [{ id: "yes", text: "Yes", votes: 1 }],
    endsAt: null,
    allowMultiple: false,
  },
};

describe("feed header style contract", () => {
  it("exports the shared header and avatar class groups", () => {
    expect(feedStyleContract).toEqual({ headerClasses, avatarClasses });
    expect(Object.keys(avatarClasses)).toEqual([
      "avatarClassName",
      "avatarImageClassName",
      "avatarInitialsClassName",
    ]);
    expect(headerClasses).toEqual(
      expect.objectContaining({
        container: expect.any(String),
        avatarButton: expect.any(String),
        metaWrapper: expect.any(String),
        primaryRow: expect.any(String),
        secondaryRow: expect.any(String),
        authorButton: expect.any(String),
        displayName: expect.any(String),
        handle: expect.any(String),
        time: expect.any(String),
        forumRoleBadge: expect.any(String),
      })
    );
  });

  it("keeps the news card contract on the shared objects", () => {
    const config = createNewsCardConfig(translate);

    expect(config.styles.headerClasses).toBe(headerClasses);
    expect(config.styles.avatarClasses).toBe(avatarClasses);

    const avatar = config.renderAvatar({ feedItem: buildNewsFeedItem(news) });
    expect(avatar.props.className).toBe(avatarClasses.avatarClassName);
    expect(avatar.props.children.props.className).toBe(
      avatarClasses.avatarInitialsClassName
    );
  });

  it("exposes and uses the shared avatar contract in opinion cards", () => {
    const { result } = renderHook(() => useOpinionCardConfig(opinion), {
      wrapper: ({ children }) => <I18nProvider>{children}</I18nProvider>,
    });

    expect(result.current.styles.headerClasses).toBe(headerClasses);
    expect(result.current.styles.avatarClasses).toBe(avatarClasses);

    const avatar = result.current.renderAvatar({
      feedItem: buildOpinionFeedItem(opinion),
    });
    expect(avatar.props.className).toBe(avatarClasses.avatarClassName);
    expect(avatar.props.children.props.className).toBe(
      avatarClasses.avatarInitialsClassName
    );
  });

  it("exposes the shared contract and preserves opinion panel props", () => {
    const contentComponentProps = {
      showActions: false,
      customPanelProp: "preserved",
    };
    const config = buildOpinionDetailConfig({
      panelTitle: "Opinion detail",
      statusRow: <span>Open</span>,
      shouldUseStanceMode: false,
      isPoll: false,
      isAma: false,
      renderComposerExtras: jest.fn(),
      replyModalProps: { title: "Reply" },
      renderAfterNews: jest.fn(),
      contentComponentProps,
    });

    expect(config.styles).toEqual({ headerClasses, avatarClasses });
    expect(config.styles.headerClasses).toBe(headerClasses);
    expect(config.styles.avatarClasses).toBe(avatarClasses);

    const panelProps = config.getPanelProps();
    expect(panelProps).toMatchObject({
      entityType: "opinion",
      title: "Opinion detail",
      allowContribution: true,
      showReputation: false,
      hideConversation: false,
      showPageLabel: false,
    });
    expect(panelProps.contentComponentProps).toMatchObject({
      ...contentComponentProps,
      showTone: false,
      showReputation: false,
      showPageCountTag: false,
    });
  });
});
