import { render, screen } from "@testing-library/react";

import { I18nProvider } from "../../../../shared/contexts/I18nContext";
import ForumsHomeTab from "./ForumsHomeTab";

jest.mock("../../../../components/feeds/forumHome/ForumHomeFeedSection", () => ({
  __esModule: true,
  default: ({ feedBehaviorContract }) => (
    <div data-testid="forum-home-contract">
      {feedBehaviorContract?.entityType ?? "missing"}
    </div>
  ),
}));

describe("ForumsHomeTab feed contract", () => {
  it("pasa el adapter de news al feed de inicio", () => {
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
