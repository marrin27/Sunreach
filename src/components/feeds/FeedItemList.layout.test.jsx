import { render, screen } from "@testing-library/react";

import { I18nProvider } from "../../shared/contexts/I18nContext";
import { FeedItemList } from "./index";

jest.mock("./news/NewsCard", () => ({
  __esModule: true,
  default: ({ news }) => <article data-testid="news-card">{news.id}</article>,
}));

jest.mock("./opinion/card/OpinionCard", () => ({
  __esModule: true,
  default: ({ opinion }) => <article data-testid="opinion-card">{opinion.id}</article>,
}));

describe("FeedItemList layout", () => {
  const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

  test("renderiza un contenedor vertical para los items", () => {
    const items = [{ id: "p1" }, { id: "p2" }];
    const { container } = renderWithI18n(<FeedItemList type="news" items={items} />);

    expect(container.firstChild).toHaveClass("feedItemList");
    expect(screen.getAllByTestId("news-card")).toHaveLength(2);
  });

  test("muestra loading con clase de estado", () => {
    const { container } = renderWithI18n(
      <FeedItemList type="news" items={[]} isLoading loadingMessage="Cargando noticias..." />
    );

    expect(container.firstChild).toHaveClass("statusMessage");
    expect(screen.getByText("Cargando noticias...")).toBeInTheDocument();
  });
});
