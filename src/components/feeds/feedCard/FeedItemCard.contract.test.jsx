import { fireEvent, render } from "@testing-library/react";
import { useEffect } from "react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { FeedInteractionProvider, useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { I18nProvider } from "../../../shared/contexts/I18nContext";
import { UserListsProvider } from "../../../features/lists/contexts/UserListsContext";
import NewsCard from "../news/NewsCard";
import OpinionCard from "../opinion/card/OpinionCard";

const baseNews = {
  id: "news-contract-1",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  avatarColor: "#2563eb",
  newsedAt: "2026-01-20T10:00:00.000Z",
  text: "News de prueba para contrato de estilos",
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
  context: "Opinión de prueba para validar header y card",
  status: "active",
  participantCount: 12,
  format: "default",
  createdBy: {
    displayName: "Luis Mora",
    handle: "@luismora",
    initials: "LM",
    avatarUrl: "",
    avatarColor: "#0ea5e9",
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
      { id: "opt-1", label: "Primera opción", votes: 5 },
      { id: "opt-2", label: "Segunda opción", votes: 3 },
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
    alt: "Imagen de contrato",
  },
  attachments: {
    media: [],
    links: [],
  },
};

function RegisterLegacyHandlers({ onNewsDetail }) {
  const { registerInteractionHandlers } = useFeedInteraction();

  useEffect(() => {
    return registerInteractionHandlers({ openNewsDetail: onNewsDetail });
  }, [onNewsDetail, registerInteractionHandlers]);

  return null;
}

describe("Feed styles contract", () => {
  test("news usa clases new-only de card y header", () => {
    const { container } = renderWithProviders(<NewsCard news={baseNews} onSelect={() => {}} />);

    const article = container.querySelector("article");
    expect(article).toBeTruthy();
    expect(article.className).toContain("card");

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(container.querySelector(".headerSecondaryRow")).toBeTruthy();
  });


  test("news renderiza nota de comunidad sin errores de reputación", () => {
    const newsWithCommunityNote = {
      ...baseNews,
      id: "news-contract-community",
      reputationStatus: "dudosa",
      comments: [
        {
          id: "community-c1",
          displayName: "Marta Ruiz",
          handle: "@martaruiz",
          initials: "MR",
          avatarUrl: "",
          text: "Hay contexto adicional validado por lectores.",
          newsedAt: "2026-01-20T11:00:00.000Z",
          likes: 10,
          dislikes: 1,
          mode: "discursion",
          replies: [],
          attachments: {
            media: [],
            links: ["https://example.com/contexto"],
          },
        },
      ],
    };

    const { getByText } = renderWithProviders(<NewsCard news={newsWithCommunityNote} onSelect={() => {}} />);

    expect(getByText("Los lectores añadieron contexto")).toBeTruthy();
  });

  test("opinion usa clases new-only de card y header", () => {
    const { container } = renderWithProviders(<OpinionCard opinion={baseOpinion} onSelect={() => {}} />);

    const article = container.querySelector("article");
    expect(article).toBeTruthy();
    expect(article.className).toContain("card");

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(container.querySelector(".headerSecondaryRow")).toBeTruthy();
  });

  test("onSelect legacy no gobierna card-click si existe feedBehaviorContract", () => {
    const legacySelect = jest.fn();
    const onOpenDetail = jest.fn();
    const { container } = renderWithProviders(
      <NewsCard
        news={baseNews}
        onSelect={legacySelect}
        feedBehaviorContract={{
          mode: "routed",
          entityType: "news",
          onOpenDetail,
        }}
      />
    );

    fireEvent.click(container.querySelector("article"));

    expect(onOpenDetail).toHaveBeenCalledWith(baseNews, {});
    expect(legacySelect).not.toHaveBeenCalled();
  });

  test("onSelect legacy no gobierna media-click", () => {
    const legacySelect = jest.fn();
    const onOpenDetail = jest.fn();
    const onOpenMedia = jest.fn();
    const { getByRole } = renderWithProviders(
      <NewsCard
        news={newsWithMedia}
        onSelect={legacySelect}
        feedBehaviorContract={{
          mode: "routed",
          entityType: "news",
          onOpenDetail,
          onOpenMedia,
        }}
      />
    );

    fireEvent.click(getByRole("button", { name: /abrir imagen/i }));

    expect(onOpenMedia).toHaveBeenCalledWith(
      newsWithMedia,
      expect.objectContaining({ id: "media-contract-1" }),
      expect.objectContaining({ mediaId: "media-contract-1", mediaType: "photo" })
    );
    expect(onOpenDetail).not.toHaveBeenCalled();
    expect(legacySelect).not.toHaveBeenCalled();
  });

  test("registerInteractionHandlers no altera media-click si existe feedBehaviorContract", () => {
    const registeredDetail = jest.fn();
    const onOpenMedia = jest.fn();
    const { getByRole } = render(
      <I18nProvider>
        <FeedbackProvider>
          <UserListsProvider>
            <FeedInteractionProvider>
              <RegisterLegacyHandlers onNewsDetail={registeredDetail} />
              <NewsCard
                news={newsWithMedia}
                feedBehaviorContract={{
                  mode: "routed",
                  entityType: "news",
                  onOpenDetail: jest.fn(),
                  onOpenMedia,
                }}
              />
            </FeedInteractionProvider>
          </UserListsProvider>
        </FeedbackProvider>
      </I18nProvider>
    );

    fireEvent.click(getByRole("button", { name: /abrir imagen/i }));

    expect(onOpenMedia).toHaveBeenCalled();
    expect(registeredDetail).not.toHaveBeenCalled();
  });
});
