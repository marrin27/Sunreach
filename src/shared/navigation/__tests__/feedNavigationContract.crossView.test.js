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
    ["Home", "Inicio", null, "home", "/post/post-1"],
    ["Foros", "Foros", null, "foros", "/post/post-1"],
    ["Listas", "Listas", null, "lists", "/post/post-1"],
    ["Perfil", "Perfil", "@tu_redaccion", "profile:@tu_redaccion", "/post/post-1"],
  ])(
    "%s: primer click abre detalle canónico y preserva origin snapshot",
    (_label, section, handle, expectedOriginKey, expectedPath) => {
      const { contract, navigateToPath, rememberViewState } = setup(section, handle);

      const detailOrigin = contract.openFeedDetail({
        entityType: "post",
        entity: { id: "post-1" },
      });

      expect(detailOrigin).toEqual(
        expect.objectContaining({
          originViewKey: expectedOriginKey,
          postId: "post-1",
          feedSelection: expect.objectContaining({ type: "post", id: "post-1" }),
        })
      );
      expect(rememberViewState).toHaveBeenCalledWith(
        expectedOriginKey,
        expect.objectContaining({
          selectedFeedEntity: expect.objectContaining({ type: "post", id: "post-1" }),
          selectedPostId: "post-1",
        })
      );
      expect(navigateToPath).toHaveBeenCalledWith(
        expectedPath,
        expect.objectContaining({
          state: expect.objectContaining({
            detailOrigin: expect.objectContaining({ originViewKey: expectedOriginKey }),
            feedEntity: expect.objectContaining({ id: "post-1" }),
          }),
        })
      );
    }
  );

  it("abre media de post sobre ruta canónica /post", () => {
    const { contract, navigateToPath } = setup("Inicio");

    contract.openFeedDetail({
      entityType: "post",
      entity: { id: "post-1" },
      options: { mediaId: "media-main" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      "/post/post-1?media=media-main",
      expect.objectContaining({
        state: expect.objectContaining({
          detailOrigin: expect.objectContaining({
            postId: "post-1",
            mediaId: "media-main",
          }),
        }),
      })
    );
  });

  it("resuelve rutas canónicas para opinion y news", () => {
    const { contract, navigateToPath } = setup("Foros");

    contract.openFeedDetail({ entityType: "opinion", entity: { id: "op-9" } });
    contract.openFeedDetail({ entityType: "news", entity: { id: "news-7" } });

    expect(navigateToPath).toHaveBeenNthCalledWith(
      1,
      "/opinion/op-9",
      expect.objectContaining({ state: expect.any(Object) })
    );
    expect(navigateToPath).toHaveBeenNthCalledWith(
      2,
      "/news/news-7",
      expect.objectContaining({ state: expect.any(Object) })
    );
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


  it("closeFeedSelection prioriza originPath y mantiene aliases estrictos", () => {
    const { contract, navigateToPath } = setup("Inicio");
    const detailOrigin = normalizeDetailOrigin({
      originViewKey: "foros",
      originPath: "/historial/tab/posts",
      feedSelection: { type: "post", id: "post-1", ownerViewKey: "foros", snapshot: { activeTab: "inicio" } },
    });

    expect(contract.closeFeedDetail).toBe(contract.closeFeedSelection);
    expect(contract.closeFeedMedia).toBe(contract.closeFeedSelection);

    const targetPath = contract.closeFeedSelection({ detailOrigin, fallbackPath: "/home" });

    expect(targetPath).toBe("/historial/tab/posts");
    expect(navigateToPath).toHaveBeenCalledWith("/historial/tab/posts");
  });

  it("resolveFeedReturnPath reconstruye por snapshot/owner y luego usa fallback explícito", () => {
    const reconstructed = resolveFeedReturnPath({
      feedSelection: {
        type: "post",
        id: "post-1",
        ownerViewKey: "notifications",
        snapshot: { activeTab: "menciones" },
      },
    });

    expect(reconstructed).toBe("/notificaciones/tab/menciones");

    const fallbackToOwnerSection = resolveFeedReturnPath(
      {
        feedSelection: {
          type: "post",
          id: "post-1",
          ownerViewKey: "notifications",
          snapshot: {},
        },
      },
      ""
    );

    expect(fallbackToOwnerSection).toBe("/notificaciones/tab/todos");
  });
  it("closeFeedDetail sin detailOrigin navega al fallback", () => {
    const { contract, navigateToPath } = setup("Inicio");

    const targetPath = contract.closeFeedDetail();

    expect(targetPath).toBe("/home");
    expect(navigateToPath).toHaveBeenCalledWith("/home");
  });
});
