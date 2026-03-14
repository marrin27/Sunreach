import { render } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../../../shared/contexts/UserListsContext";
import PostCard from "./PostCard";
import { buildPostFeedItem } from "./post.config";
import { buildInlineMediaItems } from "../detailPanel/utils/inlineMediaViewer";

const basePost = {
  id: "post-media-contract",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  avatarColor: "#2563eb",
  postedAt: "2026-01-20T10:00:00.000Z",
  text: "Post de prueba para contrato de media",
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
    <FeedbackProvider>
      <UserListsProvider>{ui}</UserListsProvider>
    </FeedbackProvider>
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
    const post = {
      ...basePost,
      media,
    };

    const { container } = renderWithProviders(<PostCard post={post} onSelect={() => {}} />);
    const image = container.querySelector("img[src]");

    expect(image).toBeTruthy();
    expect(image.getAttribute("src")).toBe(expectedUrl);

    const feedItem = buildPostFeedItem(post);
    const detailItems = buildInlineMediaItems(post, 0);

    expect(feedItem.media[0]?.url).toBe(expectedUrl);
    expect(detailItems[0]?.url).toBe(expectedUrl);
    expect(feedItem.media[0]?.id).toBe(detailItems[0]?.id);
    expect(detailItems[0]?.type).toBe(feedItem.media[0]?.type);
  });

  test("mezcla post.media + attachments.media mantiene orden y salida consistente", () => {
    const post = {
      ...basePost,
      media: { previewUrl: "https://cdn.example.com/main-preview.jpg", type: "image" },
      attachments: {
        media: [
          { src: "https://cdn.example.com/attachment-src.jpg", type: "image" },
          { url: "https://cdn.example.com/attachment-url.jpg", type: "image" },
        ],
        links: [],
      },
    };

    const feedItem = buildPostFeedItem(post);
    const detailItems = buildInlineMediaItems(post, 0);

    expect(feedItem.media.map((item) => item.url)).toEqual([
      "https://cdn.example.com/main-preview.jpg",
      "https://cdn.example.com/attachment-src.jpg",
      "https://cdn.example.com/attachment-url.jpg",
    ]);

    expect(detailItems.map((item) => item.url)).toEqual(feedItem.media.map((item) => item.url));
    expect(detailItems.map((item) => item.type)).toEqual(feedItem.media.map((item) => item.type));
  });
});
