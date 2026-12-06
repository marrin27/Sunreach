import { render, renderHook } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import {
  buildNewsPostItem,
  createNewsCardConfig,
} from "@/components/posts/news/newsPostAdapter";
import {
  buildOpinionPostItem,
  useOpinionCardConfig,
} from "@/components/posts/opinion/opinionPostAdapter";
import buildOpinionDetailConfig from "@/components/posts/opinion/detailPanel/opinionDetailConfig";
import {
  avatarClasses,
  postStyleContract,
  headerClasses,
} from "@/components/posts/postPage/styles/postStyleContract";

const translate = (_key, _vars, fallback) => fallback ?? "translated";

const news = {
  id: "news-contract",
  author: {
    displayName: "News Author",
    handle: "@news-author",
    avatarUrl: "",
  },
  publishedAt: "2026-09-11T10:00:00.000Z",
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
  publishedAt: "2026-09-11T10:00:00.000Z",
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

describe("post header style contract", () => {
  it("exports the shared header and avatar class groups", () => {
    expect(postStyleContract).toEqual({ headerClasses, avatarClasses });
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

    const avatar = config.renderAvatar({ postItem: buildNewsPostItem(news) });
    const { container } = render(avatar);
    expect(container.firstChild.className).toContain(avatarClasses.avatarClassName);
    expect(container.querySelector("span span").className).toContain(
      avatarClasses.avatarInitialsClassName
    );
  });

  it("preserves author identity from top-level and createdBy fields", () => {
    const topLevelAuthor = buildNewsPostItem({
      id: "news-top-level-author",
      authorId: "author-1",
      displayName: "Top-level Author",
      handle: "@top-level-author",
    });

    expect(topLevelAuthor.author).toMatchObject({
      id: "author-1",
      displayName: "Top-level Author",
      handle: "@top-level-author",
    });

    const createdByAuthor = buildNewsPostItem({
      id: "news-created-by-author",
      authorId: "author-2",
      createdBy: {
        _id: "author-2",
        displayName: "Created By Author",
        handle: "@created-by-author",
      },
    });

    expect(createdByAuthor.author).toMatchObject({
      id: "author-2",
      displayName: "Created By Author",
      handle: "@created-by-author",
    });
  });

  it("exposes and uses the shared avatar contract in opinion cards", () => {
    const { result } = renderHook(() => useOpinionCardConfig(opinion), {
      wrapper: ({ children }) => <I18nProvider>{children}</I18nProvider>,
    });

    expect(result.current.styles.headerClasses).toBe(headerClasses);
    expect(result.current.styles.avatarClasses).toBe(avatarClasses);

    const avatar = result.current.renderAvatar({
      postItem: buildOpinionPostItem(opinion),
    });
    const { container } = render(avatar);
    expect(container.firstChild.className).toContain(avatarClasses.avatarClassName);
    expect(container.querySelector("span span").className).toContain(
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
