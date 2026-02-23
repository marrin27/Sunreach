import { render, screen } from "@testing-library/react";

import { FeedItemList } from "./index";

jest.mock("./post/PostCard", () => ({
  __esModule: true,
  default: ({ post }) => <article data-testid="post-card">{post.id}</article>,
}));

jest.mock("./opinion/card/OpinionCard", () => ({
  __esModule: true,
  default: ({ opinion }) => <article data-testid="opinion-card">{opinion.id}</article>,
}));

describe("FeedItemList layout", () => {
  test("renderiza un contenedor vertical para los items", () => {
    const items = [{ id: "p1" }, { id: "p2" }];
    const { container } = render(<FeedItemList type="post" items={items} />);

    expect(container.firstChild).toHaveClass("feedItemList");
    expect(screen.getAllByTestId("post-card")).toHaveLength(2);
  });

  test("muestra loading con clase de estado", () => {
    const { container } = render(<FeedItemList type="post" items={[]} isLoading loadingMessage="Cargando noticias..." />);

    expect(container.firstChild).toHaveClass("statusMessage");
    expect(screen.getByText("Cargando noticias...")).toBeInTheDocument();
  });
});
