import { render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import ForumsHomeTab from "../ForumsHomeTab";

jest.mock("@/components/posts/forumHome/ForumHomePostSection", () => ({
  __esModule: true,
  default: ({ postBehaviorContract }) => (
    <div data-testid="forum-home-contract">
      {postBehaviorContract?.entityType ?? "missing"}
    </div>
  ),
}));

describe("ForumsHomeTab post contract", () => {
  it("Move the news widget to the home post.", () => {
    render(
      <I18nProvider>
        <ForumsHomeTab
          activeForumPost={null}
          activeForumPostId={null}
          postBehaviorContract={{ entityType: "news" }}
          postForumItems={[]}
          handleSelectTab={jest.fn()}
          homePostNews={[]}
          setActiveForumPostId={jest.fn()}
          onOpenProfile={jest.fn()}
        />
      </I18nProvider>
    );

    expect(screen.getByTestId("forum-home-contract")).toHaveTextContent("news");
  });
});
