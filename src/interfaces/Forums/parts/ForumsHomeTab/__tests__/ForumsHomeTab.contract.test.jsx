import { render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import ForumsHomeTab from "../ForumsHomeTab";

jest.mock("@/components/posts/forumHome/ForumHomePostSection", () => ({
  __esModule: true,
  default: ({ feedBehaviorContract }) => (
    <div data-testid="forum-home-contract">
      {feedBehaviorContract?.entityType ?? "missing"}
    </div>
  ),
}));

describe("ForumsHomeTab post contract", () => {
  it("Move the news widget to the home post.", () => {
    render(
      <I18nProvider>
        <ForumsHomeTab
          activeForumFeed={null}
          activeForumFeedId={null}
          feedBehaviorContract={{ entityType: "news" }}
          feedForumItems={[]}
          handleSelectTab={jest.fn()}
          homeFeedNews={[]}
          setActiveForumFeedId={jest.fn()}
          onOpenProfile={jest.fn()}
        />
      </I18nProvider>
    );

    expect(screen.getByTestId("forum-home-contract")).toHaveTextContent("news");
  });
});
