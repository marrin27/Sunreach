import { fireEvent, render } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/context/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { UserListsProvider } from "@/features/lists/contexts/ListsUserContext";
import NewsCard from "../../news/NewsCard";
import OpinionCard from "../../opinion/card/OpinionCard";

const baseNews = {
  id: "news-contract-1",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  newsedAt: "2026-01-20T10:00:00.000Z",
  text: "Test news for style contract",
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

const baseOpinion = {
  id: "opinion-contract-1",
  newsedAt: "2026-01-20T10:00:00.000Z",
  context: "Test opinion to validate header and card",
  status: "active",
  participantCount: 12,
  format: "default",
  createdBy: {
    displayName: "Luis Mora",
    handle: "@luismora",
    initials: "LM",
    avatarUrl: "",
  },
  stats: {
    replies: 1,
    retweets: 1,
    likes: 1,
    dislikes: 0,
    views: 5,
  },
  poll: {
    allowMultiple: false,
    endsAt: null,
    options: [
      { id: "opt-1", label: "First option", votes: 5 },
      { id: "opt-2", label: "Second option", votes: 3 },
    ],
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

const newsWithMedia = {
  ...baseNews,
  id: "news-contract-media",
  media: {
    id: "media-contract-1",
    url: "https://cdn.example.com/news-contract-media.jpg",
    type: "image",
    alt: "Contract image",
  },
  attachments: {
    media: [],
    links: [],
  },
};

describe("Feed styles contract", () => {
  test("news uses new-only classes of card and header", () => {
    const { container } = renderWithProviders(<NewsCard news={baseNews} />);

    const article = container.querySelector("article");
    expect(article).toBeTruthy();
    expect(article.className).toContain("card");

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(container.querySelector(".headerSecondaryRow")).toBeTruthy();
  });


  test("news renders community note without reputation errors", () => {
    const newsWithCommunityNote = {
      ...baseNews,
      id: "news-contract-community",
      reputationStatus: "dubious",
      comments: [
        {
          id: "community-c1",
          displayName: "Marta Ruiz",
          handle: "@martaruiz",
          initials: "MR",
          avatarUrl: "",
          text: "There is additional context validated by readers.",
          newsedAt: "2026-01-20T11:00:00.000Z",
          likes: 10,
          dislikes: 1,
          mode: "contribution",
          replies: [],
          attachments: {
            media: [],
            links: ["https://example.com/context"],
          },
        },
      ],
    };

    const { getByText } = renderWithProviders(<NewsCard news={newsWithCommunityNote} />);

    expect(getByText("Readers added context")).toBeTruthy();
  });

  test("opinion uses new-only classes of card and header", () => {
    const { container } = renderWithProviders(<OpinionCard opinion={baseOpinion} />);

    const article = container.querySelector("article");
    expect(article).toBeTruthy();
    expect(article.className).toContain("card");

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(container.querySelector(".headerSecondaryRow")).toBeTruthy();
  });

  test("feedBehaviorContract governs card-click", () => {
    const onOpenDetail = jest.fn();
    const { container } = renderWithProviders(
      <NewsCard
        news={baseNews}
        feedBehaviorContract={{
          mode: "routed",
          entityType: "news",
          onOpenDetail,
        }}
      />
    );

    fireEvent.click(container.querySelector("article"));

    expect(onOpenDetail).toHaveBeenCalledWith(baseNews, {});
  });

  test("feedBehaviorContract governs media-click", () => {
    const onOpenDetail = jest.fn();
    const onOpenMedia = jest.fn();
    const { getByRole } = renderWithProviders(
      <NewsCard
        news={newsWithMedia}
        feedBehaviorContract={{
          mode: "routed",
          entityType: "news",
          onOpenDetail,
          onOpenMedia,
        }}
      />
    );

    fireEvent.click(getByRole("button", { name: /open enlarged image/i }));

    expect(onOpenMedia).toHaveBeenCalledWith(
      newsWithMedia,
      expect.objectContaining({ id: "media-contract-1" }),
      expect.objectContaining({ mediaId: "media-contract-1", mediaType: "photo" })
    );
    expect(onOpenDetail).not.toHaveBeenCalled();
  });

  test("author click conserva userId backend para abrir profile", () => {
    const onOpenProfile = jest.fn();
    const backendNews = {
      ...baseNews,
      id: "news-backend-author",
      displayName: "Radar Deportivo",
      handle: "@radardeportivo",
      authorId: "backend-user-7",
      createdBy: {
        id: "backend-user-7",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
      },
    };
    const { getAllByRole } = renderWithProviders(
      <NewsCard news={backendNews} onOpenProfile={onOpenProfile} />
    );

    fireEvent.click(getAllByRole("button", { name: /abrir perfil/i })[0]);

    expect(onOpenProfile).toHaveBeenCalledWith(
      expect.objectContaining({
        handle: "@radardeportivo",
        userId: "backend-user-7",
      })
    );
  });

  test("author click no promociona id local de createdBy a userId backend", () => {
    const onOpenProfile = jest.fn();
    const fixtureNews = {
      ...baseNews,
      id: "news-fixture-author",
      displayName: "Sevilla Mueve",
      handle: "@sevillamueve",
      createdBy: {
        id: "sevilla-mueve",
        displayName: "Sevilla Mueve",
        handle: "@sevillamueve",
        initials: "SM",
      },
    };
    const { getAllByRole } = renderWithProviders(
      <NewsCard news={fixtureNews} onOpenProfile={onOpenProfile} />
    );

    fireEvent.click(getAllByRole("button", { name: /abrir perfil/i })[0]);

    expect(onOpenProfile).toHaveBeenCalledWith(
      expect.not.objectContaining({
        userId: "sevilla-mueve",
      })
    );
  });

  test("feed card author handle always displays with leading @", () => {
    const newsWithoutPrefix = {
      ...baseNews,
      id: "news-handle-missing-prefix",
      displayName: "Mi Perfil",
      handle: "micuenta",
      createdBy: {
        displayName: "Mi Perfil",
        handle: "micuenta",
        initials: "MP",
        avatarUrl: "",
      },
    };

    const { getByText } = renderWithProviders(<NewsCard news={newsWithoutPrefix} />);

    expect(getByText("@micuenta")).toBeTruthy();
  });
});
