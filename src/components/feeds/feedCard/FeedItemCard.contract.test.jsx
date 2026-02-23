import { render } from "@testing-library/react";

import { FeedbackProvider } from "../../../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../../../shared/contexts/UserListsContext";
import PostCard from "../post/PostCard";
import OpinionCard from "../opinion/card/OpinionCard";

const basePost = {
  id: "post-contract-1",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  initials: "AP",
  avatarUrl: "",
  avatarColor: "#2563eb",
  postedAt: "2026-01-20T10:00:00.000Z",
  text: "Post de prueba para contrato de estilos",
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
  postedAt: "2026-01-20T10:00:00.000Z",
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
    <FeedbackProvider>
      <UserListsProvider>{ui}</UserListsProvider>
    </FeedbackProvider>
  );

describe("Feed styles contract", () => {
  test("post usa clases new-only de card y header", () => {
    const { container } = renderWithProviders(<PostCard post={basePost} onSelect={() => {}} />);

    const article = container.querySelector("article");
    expect(article).toBeTruthy();
    expect(article.className).toContain("card");

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(container.querySelector(".headerSecondaryRow")).toBeTruthy();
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
});
