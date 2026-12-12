import { render } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/contexts/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { UserListsProvider } from "@/features/lists/contexts/ListsUserContext";
import NewsCard from "./NewsCard";
import { buildNewsPostItem } from "./newsPostAdapter";
import { buildInlineMediaItems } from "../detailPanel/utils/inlineMediaViewer";

jest.mock("@/features/lists/repositories/lists.repository", () => ({
  ...jest.requireActual("@/features/lists/repositories/lists.repository"),
  listListsOverview: jest.fn().mockResolvedValue([]),
}));

const baseNews = {
  id: "news-media-contract",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  publishedAt: "2026-01-20T10:00:00.000Z",
  text: "Test news for media contract",
  media: null,
  attachments: {
    media: [],
    links: [],
  },
  stats: {
    replies: 1,
    retweets: 2,
    likes: 3,
    dislikes: 0,
    views: 10,
  },
};

const renderWithProviders = (ui) =>
  render(
    <I18nProvider>
      <FeedbackProvider>
        <UserListsProvider>{ui}</UserListsProvider>
      </FeedbackProvider>
    </I18nProvider>
  );

describe("Media normalization contract", () => {
  test.each([
    {
      label: "media with url",
      media: {
        id: "news-media-contract-media-main",
        url: "https://cdn.example.com/url-image.jpg",
        type: "image",
      },
      expectedUrl: "https://cdn.example.com/url-image.jpg",
    },
    {
      label: "media with URL and alternate metadata",
      media: {
        url: "https://cdn.example.com/preview-image.jpg",
        previewUrl: "https://cdn.example.com/preview-image.jpg",
        id: "news-media-contract-media-main",
        type: "image",
      },
      expectedUrl: "https://cdn.example.com/preview-image.jpg",
    },
    {
      label: "media with URL and source metadata",
      media: {
        url: "https://cdn.example.com/src-image.jpg",
        src: "https://cdn.example.com/src-image.jpg",
        id: "news-media-contract-media-main",
        type: "image",
      },
      expectedUrl: "https://cdn.example.com/src-image.jpg",
    },
  ])("$label maintains same output in card and detail", ({ media, expectedUrl }) => {
    const news = {
      ...baseNews,
      media,
    };

    const { container } = renderWithProviders(<NewsCard news={news} />);
    const image = container.querySelector("img[src]");

    expect(image).toBeTruthy();
    expect(image.getAttribute("src")).toBe(expectedUrl);

    const postItem = buildNewsPostItem(news);
    const detailItems = buildInlineMediaItems(news, 0);

    expect(postItem.media[0]?.url).toBe(expectedUrl);
    expect(detailItems[0]?.url).toBe(expectedUrl);
    expect(postItem.media[0]?.id).toBe(detailItems[0]?.id);
    expect(detailItems[0]?.type).toBe(postItem.media[0]?.type);
  });

  test("mix news.media + attachments.media maintains order and consistent output", () => {
    const news = {
      ...baseNews,
      media: {
        url: "https://cdn.example.com/main-preview.jpg",
        previewUrl: "https://cdn.example.com/main-preview.jpg",
        id: "news-media-contract-media-main",
        type: "image",
      },
      attachments: {
        media: [
          {
            url: "https://cdn.example.com/attachment-src.jpg",
            src: "https://cdn.example.com/attachment-src.jpg",
            id: "news-media-contract-attachment-0",
            type: "image",
          },
          {
            id: "news-media-contract-attachment-1",
            url: "https://cdn.example.com/attachment-url.jpg",
            type: "image",
          },
        ],
        links: [],
      },
    };

    const postItem = buildNewsPostItem(news);
    const detailItems = buildInlineMediaItems(news, 0);

    expect(postItem.media.map((item) => item.url)).toEqual([
      "https://cdn.example.com/main-preview.jpg",
      "https://cdn.example.com/attachment-src.jpg",
      "https://cdn.example.com/attachment-url.jpg",
    ]);

    expect(detailItems.map((item) => item.url)).toEqual(postItem.media.map((item) => item.url));
    expect(detailItems.map((item) => item.type)).toEqual(postItem.media.map((item) => item.type));
  });
});
