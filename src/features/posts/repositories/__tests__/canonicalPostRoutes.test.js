import { listCanonicalNews } from "@/dataSource/canonicalPosts";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { resolvePostRouteEntity } from "../postDocument.repository.mock";

describe("canonical post route round-trips", () => {
  it.each(listCanonicalNews().map((news) => [news.publicId, news]))(
    "builds a detail route that resolves for canonical news %s",
    (_publicId, news) => {
      const path = PostRouteService.buildDetailPath({
        entityType: news.type,
        entityId: news.publicId,
        entity: news,
      });

      expect(path).toBeTruthy();
      const parsed = PostRouteService.parseDetailPath(path);
      expect(parsed).toBeTruthy();

      const resolved = resolvePostRouteEntity({
        scope: parsed.params.scope,
        ownerSlug: parsed.params.ownerSlug,
        postType: parsed.type,
        publicId: parsed.params.publicId,
      });

      expect(resolved).not.toBeNull();
    }
  );
});
