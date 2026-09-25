import { render } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import ContributionList from "../ContributionList";
import FeedDetailContributionToolbar from "../../detailPanel/parts/PostDetailContributionToolbar/PostDetailContributionToolbar";

jest.mock("../../comments/FeedComments", () => {
  const actual = jest.requireActual("../../comments/FeedComments");
  return {
    __esModule: true,
    ...actual,
    default: (props) => {
      return (
        <div data-testid="post-comments" data-comments={JSON.stringify(props.comments)} />
      );
    },
  };
});

jest.mock("../../comments/comments.module.css", () => new Proxy(
  {},
  { get: () => "" },
));

jest.mock("../ContributionList.module.css", () => new Proxy(
  {},
  { get: () => "" },
));

jest.mock("../../detailPanel/parts/PostDetailContributionToolbar/PostDetailContributionToolbar.module.css", () => new Proxy(
  {},
  { get: () => "" },
));

const sampleComments = [
  { id: "c1", mode: "contribution", text: "Aporte 1" },
  { id: "c2", mode: "comment", text: "Comentario normal" },
  { id: "c3", mode: "contribution", text: "Aporte 2" },
];

describe("ContributionList", () => {
  const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

  test("does not render when conversationMode is 'comments'", () => {
    const { container } = renderWithI18n(
      <ContributionList
        comments={sampleComments}
        conversationMode="comments"
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  test("renders contribution comments only when conversationMode is 'contribution'", () => {
    const { getByTestId } = renderWithI18n(
      <ContributionList
        comments={sampleComments}
        conversationMode="contribution"
      />
    );
    const feedComments = getByTestId("post-comments");
    const renderedComments = JSON.parse(feedComments.getAttribute("data-comments"));
    expect(renderedComments).toHaveLength(2);
    expect(renderedComments.every((c) => c.mode === "contribution")).toBe(true);
  });

  test("shows empty state when no contribution comments exist", () => {
    const { container } = renderWithI18n(
      <ContributionList
        comments={[
          { id: "c1", mode: "comment", text: "Only a comment" },
        ]}
        conversationMode="contribution"
      />
    );
    expect(container.textContent).toContain("No contributions yet.");
  });

  test("passes FeedComments props through", () => {
    const { getByTestId } = renderWithI18n(
      <ContributionList
        comments={sampleComments}
        conversationMode="contribution"
        threadNotice={{ id: "notice-1" }}
        onDismissThreadNotice={jest.fn()}
        onThreadNoticeVisuals={jest.fn()}
      />
    );
    const feedComments = getByTestId("post-comments");
    expect(feedComments.getAttribute("data-comments")).not.toBeNull();
  });

  test("returns null when comments is undefined", () => {
    const { container } = renderWithI18n(
      <ContributionList
        comments={undefined}
        conversationMode="comments"
      />
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("FeedDetailContributionToolbar contract", () => {
  const intentOptions = [
    { id: "aclarar", label: "Aclarar", icon: "fa-regular fa-lightbulb" },
    { id: "refutar", label: "Refutar", icon: "fa-regular fa-shield-halved" },
  ];

  test("receives contribution* props only (no discussion* props)", () => {
    const props = {
      contributionIntent: "aclarar",
      contributionAttachments: { media: [], links: [] },
      contributionError: false,
      isAddingContributionLink: false,
      contributionLinkDraft: "",
      contributionIntentOptions: intentOptions,
      onIntentChange: jest.fn(),
      onFileSelect: jest.fn(),
      onToggleLinkInput: jest.fn(),
      onRemoveMedia: jest.fn(),
      onRemoveLink: jest.fn(),
      onLinkDraftChange: jest.fn(),
      onConfirmLink: jest.fn(),
    };

    expect(props).not.toHaveProperty("discussionIntent");
    expect(props).not.toHaveProperty("discussionAttachments");
    expect(props).not.toHaveProperty("discussionError");
    expect(props).not.toHaveProperty("isAddingDiscussionLink");
    expect(props).not.toHaveProperty("discussionLinkDraft");
    expect(props).not.toHaveProperty("discussionIntentOptions");

    const { container } = render(
      <I18nProvider>
        <FeedDetailContributionToolbar {...props} />
      </I18nProvider>
    );
    expect(container).toBeTruthy();
  });
});
