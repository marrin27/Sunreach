import {
  createFeedNavigationContract,
  normalizeDetailOrigin,
  resolveFeedReturnPath,
} from "../feedNavigationContract";

describe("feedNavigationContract cross-view regression", () => {
  const baseSnapshot = {
    home: { scrollTop: 180, selectedPostId: null },
    foros: { activeTab: "inicio", scrollTop: 120, selectedPostId: null },
    lists: { activeListId: "lista-1", scrollTop: 340, selectedPostId: null },
    "profile:@tu_redaccion": { activeTab: "posts", scrollTop: 260, selectedPostId: null },
  };

  const setup = (activeSection, activeProfileHandle = null) => {
    const navigateToPath = jest.fn();
    const rememberViewState = jest.fn();
    const getViewState = jest.fn((viewKey, fallback) => baseSnapshot[viewKey] ?? fallback);

    const contract = createFeedNavigationContract({
      activeSection,
      activeProfileHandle,
      getViewState,
      rememberViewState,
      navigateToPath,
    });

    return { contract, navigateToPath, rememberViewState };
  };

  it.each([
    ["Home", "Inicio", null, "home"],
    ["Foros", "Foros", null, "foros"],
    ["Listas", "Listas", null, "lists"],
    ["Perfil", "Perfil", "@tu_redaccion", "profile:@tu_redaccion"],
  ])("%s: primer click abre detalle y preserva origin snapshot", (_label, section, handle, expectedOriginKey) => {
    const { contract, navigateToPath, rememberViewState } = setup(section, handle);

    const detailOrigin = contract.openFeedDetail({
      entityType: "post",
      entity: { id: "post-1" },
    });

    expect(detailOrigin).toEqual(
      expect.objectContaining({
        originViewKey: expectedOriginKey,
        postId: "post-1",
      })
    );
    expect(navigateToPath).toHaveBeenCalledWith("/post/post-1", {
      state: { detailOrigin: expect.any(Object) },
    });
    expect(rememberViewState).toHaveBeenCalledWith(expectedOriginKey, expect.objectContaining({ selectedPostId: "post-1" }));
  });

  it.each([
    ["home", "/home"],
    ["foros", "/foros/tab/inicio"],
    ["lists", "/listas/lista-1"],
    ["profile:@tu_redaccion", "/@tu_redaccion/tab/posts"],
  ])("%s: cierre de media/detail retorna al origen correcto", (originViewKey, expectedPath) => {
    const detailOrigin = normalizeDetailOrigin({
      originViewKey,
      originSnapshot: baseSnapshot[originViewKey] ?? { scrollTop: 0 },
      postId: "post-1",
      mediaId: "post-1-media-main",
    });

    expect(resolveFeedReturnPath(detailOrigin, "/home")).toBe(expectedPath);
  });
});
