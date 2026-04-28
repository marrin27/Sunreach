import { render } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { I18nProvider } from "../../../shared/contexts/I18nContext";
import { UserListsProvider } from "../../../features/lists/contexts/UserListsContext";
import NewsCard from "./NewsCard";
import { buildNewsFeedItem } from "./news.config";
import { buildInlineMediaItems } from "../detailPanel/utils/inlineMediaViewer";

const baseNews = {
  id: "news-media-contract",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  avatarColor: "#2563eb",
  newsedAt: "2026-01-20T10:00:00.000Z",
  text: "News de prueba para contrato de media",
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

describe("Contrato de normalización de media", () => {
  test.each([
    {
      label: "media con url",
      media: { url: "https://cdn.example.com/url-image.jpg", type: "image" },
      expectedUrl: "https://cdn.example.com/url-image.jpg",
    },
    {
      label: "media con previewUrl",
      media: { previewUrl: "https://cdn.example.com/preview-image.jpg", type: "image" },
      expectedUrl: "https://cdn.example.com/preview-image.jpg",
    },
    {
      label: "media con src",
      media: { src: "https://cdn.example.com/src-image.jpg", type: "image" },
      expectedUrl: "https://cdn.example.com/src-image.jpg",
    },
  ])("$label mantiene la misma salida en card y detail", ({ media, expectedUrl }) => {
    const news = {
      ...baseNews,
      media,
    };

    const { container } = renderWithProviders(<NewsCard news={news} onSelect={() => {}} />);
    const image = container.querySelector("img[src]");

    expect(image).toBeTruthy();
    expect(image.getAttribute("src")).toBe(expectedUrl);

    const feedItem = buildNewsFeedItem(news);
    const detailItems = buildInlineMediaItems(news, 0);

    expect(feedItem.media[0]?.url).toBe(expectedUrl);
    expect(detailItems[0]?.url).toBe(expectedUrl);
    expect(feedItem.media[0]?.id).toBe(detailItems[0]?.id);
    expect(detailItems[0]?.type).toBe(feedItem.media[0]?.type);
  });

  test("mezcla news.media + attachments.media mantiene orden y salida consistente", () => {
    const news = {
      ...baseNews,
      media: { previewUrl: "https://cdn.example.com/main-preview.jpg", type: "image" },
      attachments: {
        media: [
          { src: "https://cdn.example.com/attachment-src.jpg", type: "image" },
          { url: "https://cdn.example.com/attachment-url.jpg", type: "image" },
        ],
        links: [],
      },
    };

    const feedItem = buildNewsFeedItem(news);
    const detailItems = buildInlineMediaItems(news, 0);

    expect(feedItem.media.map((item) => item.url)).toEqual([
      "https://cdn.example.com/main-preview.jpg",
      "https://cdn.example.com/attachment-src.jpg",
      "https://cdn.example.com/attachment-url.jpg",
    ]);

    expect(detailItems.map((item) => item.url)).toEqual(feedItem.media.map((item) => item.url));
    expect(detailItems.map((item) => item.type)).toEqual(feedItem.media.map((item) => item.type));
  });
});
