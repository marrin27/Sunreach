import { SEARCH_PEOPLE_RESULTS, SEARCH_SUGGESTION_PROFILES } from "../../repositories/searchRepository";
import { communityVoices } from "../../repositories/exploreRepository";
import { LISTS_FEATURED_SOURCES, LISTS_OVERVIEW } from "../../repositories/listRepository";
import { NOTIFICATION_ITEMS } from "../../repositories/notificationRepository";
import { getOpinionById } from "../../repositories/opinionRepository";
import { getProfileByHandle } from "../../repositories/profileRepository";

describe("identity hydration datasets", () => {
  test("hidrata resultados de búsqueda desde el registro de perfiles", () => {
    const profile = getProfileByHandle("@AlbaNovoa");
    const maria = SEARCH_PEOPLE_RESULTS.find((entry) => entry.handle === profile.handle);

    expect(maria).toEqual(
      expect.objectContaining({
        id: profile.id,
        name: profile.displayName,
        displayName: profile.displayName,
        initials: profile.initials,
        avatarUrl: profile.avatarUrl,
      })
    );
  });

  test("las sugerencias reutilizan el mismo dataset hidratado", () => {
    expect(SEARCH_SUGGESTION_PROFILES).toEqual(SEARCH_PEOPLE_RESULTS.slice(0, 4));
  });

  test("communityVoices reutiliza nombre, bio e identidad del perfil real", () => {
    const profile = getProfileByHandle("@MariaCuenta");
    const voice = communityVoices.find((entry) => entry.handle === profile.handle);

    expect(voice).toEqual(
      expect.objectContaining({
        handle: profile.handle,
        name: profile.displayName,
        displayName: profile.displayName,
        initials: profile.initials,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
      })
    );
  });

  test("los comentarios de opiniones heredan identidad desde profiles", () => {
    const opinion = getOpinionById("opinion-alertas-001");
    const comment = opinion.comments[0];
    const reply = comment.replies[0];
    const commentProfile = getProfileByHandle(comment.handle);
    const replyProfile = getProfileByHandle(reply.handle);

    expect(comment).toEqual(
      expect.objectContaining({
        displayName: commentProfile.displayName,
        initials: commentProfile.initials,
        avatarUrl: commentProfile.avatarUrl,
      })
    );

    expect(reply).toEqual(
      expect.objectContaining({
        displayName: replyProfile.displayName,
        initials: replyProfile.initials,
        avatarUrl: replyProfile.avatarUrl,
      })
    );
  });

  test("las listas usan referencias de perfil y se hidratan desde el registro compartido", () => {
    const list = LISTS_OVERVIEW.find((entry) => entry.id === "movilidad-diaria");
    const listOwner = getProfileByHandle("@SevillaMueve");
    const post = list.posts[0];
    const postAuthor = getProfileByHandle(post.handle);
    const featuredSource = LISTS_FEATURED_SOURCES.find((entry) => entry.handle === "@radar_vecinal");
    const featuredProfile = getProfileByHandle("@radar_vecinal");

    expect(list.createdBy).toEqual(
      expect.objectContaining({
        handle: listOwner.handle,
        displayName: listOwner.displayName,
        initials: listOwner.initials,
      })
    );

    expect(post).toEqual(
      expect.objectContaining({
        handle: postAuthor.handle,
        displayName: postAuthor.displayName,
        initials: postAuthor.initials,
        avatarUrl: postAuthor.avatarUrl,
      })
    );

    expect(featuredSource).toEqual(
      expect.objectContaining({
        handle: featuredProfile.handle,
        displayName: featuredProfile.displayName,
        initials: featuredProfile.initials,
        avatarUrl: featuredProfile.avatarUrl,
      })
    );
  });

  test("las notificaciones de foros reutilizan actores del registro de perfiles", () => {
    const forumNotification = NOTIFICATION_ITEMS.find((entry) => entry.id === "notif-010");
    const forumActor = getProfileByHandle("@SalaSituacion");

    expect(forumNotification).toEqual(
      expect.objectContaining({
        handle: forumActor.handle,
        displayName: forumActor.displayName,
        initials: forumActor.initials,
        avatarUrl: forumActor.avatarUrl,
      })
    );
  });
});
