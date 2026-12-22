import { render, screen } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import PostCommentToolbar from "../PostCommentToolbar";

function renderToolbar(props = {}) {
  return render(
    <I18nProvider>
      <PostCommentToolbar
        comment={{ id: "c1" }}
        reaction={{ likes: 0, dislikes: 0, liked: false, disliked: false }}
        replyCount={3}
        isTargetReplied={() => false}
        onReply={() => {}}
        {...props}
      />
    </I18nProvider>
  );
}

describe("PostCommentToolbar reply count", () => {
  it("shows the plain count when every reply is loaded", () => {
    renderToolbar({ hasMoreReplies: false });
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("adds a plus when the backend has more replies", () => {
    renderToolbar({ hasMoreReplies: true });
    expect(screen.getByText("3+")).toBeInTheDocument();
  });
});
