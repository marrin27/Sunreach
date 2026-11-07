import {
  isArrayPayload,
  isObjectPayload,
  resolveApiOrMock,
} from "@/api/apiRepository";
import { hydrateUserCollection } from "@/contracts/hydration";
import { hydrateUserEntry } from "./selectors";
import { FEATURED_SOURCES_DATASET } from "./featuredSources.mock";

export function getFeaturedSources() {
  return hydrateUserCollection(FEATURED_SOURCES_DATASET, hydrateUserEntry);
}

export function listFeaturedSources() {
  return resolveApiOrMock({
    path: "/featured-sources",
    mockResolver: getFeaturedSources,
    validate: (data) =>
      isArrayPayload(data) &&
      data.every(
        (source) =>
          isObjectPayload(source) &&
          (typeof source.id === "string" || typeof source.id === "number") &&
          typeof source.handle === "string" &&
          typeof source.displayName === "string" &&
          typeof source.initials === "string" &&
          (source.avatarUrl === null || typeof source.avatarUrl === "string") &&
          typeof source.bio === "string"
      ),
    domain: "featuredSources",
  });
}
