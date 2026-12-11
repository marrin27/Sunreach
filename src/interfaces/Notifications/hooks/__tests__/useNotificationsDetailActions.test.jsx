import { act, renderHook } from "@testing-library/react";
import { PostInteractionProvider } from "@/components/posts/behavior/contexts/PostInteractionContext";
import useNotificationsDetailActions from "../useNotificationsDetailActions";

function renderNotificationActions(post) {
  const openPostDetail = jest.fn();
  const rememberSnapshot = jest.fn();
  const newsById = new Map([[post.id, post]]);
  const wrapper = ({ children }) => (
    <PostInteractionProvider openPostDetail={openPostDetail}>
      {children}
    </PostInteractionProvider>
  );
  const { result } = renderHook(
    () => useNotificationsDetailActions({ newsById, rememberSnapshot, setActiveTab: jest.fn() }),
    { wrapper }
  );

  return { result, openPostDetail, rememberSnapshot };
}

describe("useNotificationsDetailActions", () => {
  it("routes opinion notifications to the opinion detail route", () => {
    const opinion = { id: "opinion-1", type: "opinion" };
    const { result, openPostDetail, rememberSnapshot } = renderNotificationActions(opinion);

    act(() => result.current.handleOpenNotification({ targetNewsId: opinion.id }));

    expect(rememberSnapshot).toHaveBeenCalledTimes(1);
    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "opinion",
      entity: opinion,
      options: {},
    });
  });

  it("keeps news notifications on the news detail route", () => {
    const news = { id: "news-1", type: "news" };
    const { result, openPostDetail } = renderNotificationActions(news);

    act(() => result.current.handleOpenNotification({ targetNewsId: news.id }));

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: {},
    });
  });

  it("passes reply notification targets through to post navigation", () => {
    const news = { id: "news-1", type: "news" };
    const { result, openPostDetail } = renderNotificationActions(news);

    act(() => result.current.handleOpenNotification({
      targetNewsId: news.id,
      targetCommentId: "comment-1",
      targetReplyId: "reply-1",
    }));

    expect(openPostDetail).toHaveBeenCalledWith({
      entityType: "news",
      entity: news,
      options: { commentId: "comment-1", replyId: "reply-1" },
    });
  });
});
