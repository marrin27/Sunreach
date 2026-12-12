import { render } from "@testing-library/react";

import { FeedbackProvider } from "@/components/feedback/contexts/FeedbackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { UserListsProvider } from "@/features/lists/contexts/ListsUserContext";
import PostPage from "../PostPage";
import usePostPageModel from "../hooks/usePostPageModel";
import { POST_PAGE_VARIANT, resolvePostPageStyles } from "../styles/postPageStyles";
import { resolvePageMeta } from "../pageMeta";

const t = (key, params, fallback) => fallback;

const entity = {
  id: "news-parity-1",
  authorId: "author-user-42",
  displayName: "Ana Pérez",
  handle: "@anaperez",
  publishedAt: "2026-01-20T10:00:00.000Z",
  text: "Parity fixture",
  media: null,
  attachments: { media: [], links: [] },
  stats: { replies: 1, retweets: 2, likes: 3, dislikes: 0, views: 10 },
};

/**
 * Renders the hook's model into a bare shell for both variants.
 *
 * The point of this test is that the *inputs* a post view needs are identical
 * regardless of density. If a renderer has to derive something itself, that is
 * exactly the drift the shared layer is supposed to prevent.
 */
function renderVariant(variant, postEntity = entity) {
  const styles = resolvePostPageStyles(variant);

  function Probe() {
    const model = usePostPageModel({ entity: postEntity, entityType: "news" });
    const pageMeta = resolvePageMeta({ entity: postEntity, t });

    return (
      <PostPage
        headerClasses={styles.headerClasses}
        headerRowClassName={styles.headerRow}
        identity={model.identity}
        timeLabel={model.relativeTimeLabel}
        showTime={Boolean(model.relativeTimeLabel)}
        onOpenProfile={() => {}}
        renderSecondary={() => <span data-testid="total">{pageMeta.totalLabel}</span>}
        entity={postEntity}
        bodyText={model.bodyText}
      />
    );
  }

  return render(
    <I18nProvider>
      <FeedbackProvider>
        <UserListsProvider>
          <Probe />
        </UserListsProvider>
      </FeedbackProvider>
    </I18nProvider>
  );
}

describe("post view parity across variants", () => {
  it("renders the same identity, timestamp and body text in both variants", () => {
    const card = renderVariant(POST_PAGE_VARIANT.CARD);
    const cardText = card.container.textContent;

    card.unmount();

    const detail = renderVariant(POST_PAGE_VARIANT.DETAIL_ROW);

    expect(detail.container.textContent).toBe(cardText);
  });

  it("renders the same author handle in both variants", () => {
    const card = renderVariant(POST_PAGE_VARIANT.CARD);
    const cardHandle = card.getByText("@anaperez");

    card.unmount();

    const detail = renderVariant(POST_PAGE_VARIANT.DETAIL_ROW);

    expect(detail.getByText("@anaperez")).toBeTruthy();
    expect(cardHandle).toBeTruthy();
  });

  it("keeps the author's account ID out of the visible header", () => {
    const { queryByText, getByText } = renderVariant(POST_PAGE_VARIANT.CARD);

    expect(getByText("@anaperez")).toBeTruthy();
    expect(queryByText("ID: author-user-42")).toBeNull();
  });

  it("uses nested author identity when inline entity identity is blank", () => {
    const { getByText, queryByText } = renderVariant(POST_PAGE_VARIANT.CARD, {
      ...entity,
      displayName: "",
      handle: "",
      avatarUrl: "",
      author: {
        id: "nested-author-id",
        displayName: "Nested Author",
        handle: "@nestedauthor",
        avatarUrl: "nested-avatar.jpg",
      },
      authorId: "nested-author-id",
    });

    expect(getByText("Nested Author")).toBeTruthy();
    expect(getByText("@nestedauthor")).toBeTruthy();
    expect(queryByText("ID: nested-author-id")).toBeNull();
  });

  it("agrees on the page total in both variants", () => {
    const card = renderVariant(POST_PAGE_VARIANT.CARD);
    const cardTotal = card.getByTestId("total").textContent;

    card.unmount();

    const detail = renderVariant(POST_PAGE_VARIANT.DETAIL_ROW);

    expect(detail.getByTestId("total").textContent).toBe(cardTotal);
  });

  it("renders a header container in both variants", () => {
    const card = renderVariant(POST_PAGE_VARIANT.CARD);

    expect(card.container.querySelector(".headerContainer")).toBeTruthy();
    expect(card.container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(card.container.querySelector(".headerSecondaryRow")).toBeTruthy();

    card.unmount();

    const detail = renderVariant(POST_PAGE_VARIANT.DETAIL_ROW);

    expect(detail.container.querySelector(".headerContainer")).toBeTruthy();
    expect(detail.container.querySelector(".headerPrimaryRow")).toBeTruthy();
    expect(detail.container.querySelector(".headerSecondaryRow")).toBeTruthy();
  });
});

describe("PostPage composition contract", () => {
  const styles = resolvePostPageStyles(POST_PAGE_VARIANT.CARD);

  const renderView = (props) =>
    render(
      <I18nProvider>
        <PostPage
          headerClasses={styles.headerClasses}
          identity={entity}
          onOpenProfile={() => {}}
          entity={entity}
          bodyExtra={<p data-testid="body">body</p>}
          {...props}
        />
      </I18nProvider>
    );

  it("renders nothing without page content", () => {
    const { container } = renderView({ entity: null, bodyExtra: null });

    expect(container).toBeEmptyDOMElement();
  });

  it("omits the header row extra entirely when no slot is passed", () => {
    const { container } = renderView({});

    expect(container.querySelector(".headerContainer")).toBeTruthy();
    expect(container.textContent).not.toContain("menu");
  });

  it("renders the header extra when the parent supplies one", () => {
    const { getByTestId } = renderView({
      headerExtra: <span data-testid="extra">menu</span>,
    });

    expect(getByTestId("extra")).toBeTruthy();
  });

  it("omits the actions slot when the parent does not supply one", () => {
    const { queryByTestId } = renderView({ actions: null });

    expect(queryByTestId("actions")).toBeNull();
  });

  it("does not require a translation function to render", () => {
    const { getByTestId } = renderView({});

    expect(getByTestId("body")).toBeTruthy();
  });
});
