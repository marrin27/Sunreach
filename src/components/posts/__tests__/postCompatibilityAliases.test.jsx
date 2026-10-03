jest.mock("@/dataSource/canonicalLists", () => ({
  listCanonicalLists: () => [],
}));

import {
  PostMediaViewer,
  PostVideoPlayer,
  PostCard,
  PostDetailPanel,
  NewsCard,
  NewsDetailPanel,
  OpinionCard,
  OpinionDetailPanel,
  buildPostItemActions,
  buildPostActions,
} from "..";
import DirectPostMediaViewer from "../media/PostMediaViewer";
import DirectPostVideoPlayer from "../media/PostVideoPlayer/PostVideoPlayer";
import DirectPostCard from "../postCard/PostCard";
import DirectPostDetailPanel from "../detailPanel/PostDetailPanel";
import DirectNewsCard from "../news/NewsCard";
import DirectNewsDetailPanel from "../news/NewsDetailPanel";
import DirectOpinionCard from "../opinion/card/OpinionCard";
import DirectOpinionDetailPanel from "../opinion/detailPanel/OpinionDetailPanel";
import * as actionsFactory from "../actions/actionsFactory";

describe("post component compatibility aliases", () => {
  it("re-exports the canonical implementations from the posts barrel", () => {
    expect(PostMediaViewer).toBe(DirectPostMediaViewer);
    expect(PostVideoPlayer).toBe(DirectPostVideoPlayer);
    expect(PostCard).toBe(DirectPostCard);
    expect(PostDetailPanel).toBe(DirectPostDetailPanel);
    expect(NewsCard).toBe(DirectNewsCard);
    expect(NewsDetailPanel).toBe(DirectNewsDetailPanel);
    expect(OpinionCard).toBe(DirectOpinionCard);
    expect(OpinionDetailPanel).toBe(DirectOpinionDetailPanel);
  });

  it("keeps buildPostActions as an alias of buildPostItemActions", () => {
    expect(buildPostActions).toBe(buildPostItemActions);
    expect(buildPostActions).toBe(actionsFactory.buildPostItemActions);
  });
});
