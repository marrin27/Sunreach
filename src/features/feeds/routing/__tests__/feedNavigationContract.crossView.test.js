import {
  createFeedNavigationContract,
  normalizeDetailOrigin,
  resolveFeedReturnPath,
} from "../feedNavigationContract";

describe("feedNavigationContract cross-view regression", () => {
  const baseSnapshot = {
    home: { scrollTop: 180 },
    forums: { activeTab: "all", scrollTop: 120 },
    lists: { activeListId: "lista-1", scrollTop: 340 },
    "profile:@tu_redaccion": { activeTab: "news", scrollTop: 260 },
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
    ["Home", "Inicio", null, "home", "/u/tu_redaccion/news/news-1"],
    ["Foros", "Foros", null, "forums", "/u/tu_redaccion/news/news-1"],
    ["Listas", "Listas", null, "lists", "/u/tu_redaccion/news/news-1"],
    ["Perfil", "Perfil", "@tu_redaccion", "profile:@tu_redaccion", "/u/tu_redaccion/news/news-1"],
  ])(
    "%s: primer click abre detalle canónico y preserva origin snapshot",
    (_label, section, handle, expectedOriginKey, expectedPath) => {
      const { contract, navigateToPath, rememberViewState } = setup(section, handle);

      const detailOrigin = contract.openFeedDetail({
        entityType: "news",
        entity: { id: "news-1", handle: "@tu_redaccion" },
      });

      expect(detailOrigin).toEqual(
        expect.objectContaining({
          originViewKey: expectedOriginKey,
          newsId: "news-1",
          feedSelection: expect.objectContaining({ type: "news", id: "news-1" }),
        })
      );
      expect(rememberViewState).toHaveBeenCalledWith(
        expectedOriginKey,
        expect.objectContaining({
          selectedFeedEntity: expect.objectContaining({ type: "news", id: "news-1" }),
        })
      );
      expect(navigateToPath).toHaveBeenCalledWith(
        expect.stringContaining(expectedPath),
        expect.objectContaining({
          state: expect.objectContaining({
            detailOrigin: expect.objectContaining({ originViewKey: expectedOriginKey }),
            feedEntity: expect.objectContaining({ id: "news-1" }),
          }),
        })
      );
    }
  );

  it("abre media de news sobre ruta canónica segmentada /photo", () => {
    const { contract, navigateToPath } = setup("Inicio");

    contract.openFeedDetail({
      entityType: "news",
      entity: { id: "news-1", handle: "@tu_redaccion" },
      options: { mediaId: "media-main" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-1/photo/media-main"),
      expect.objectContaining({
        state: expect.objectContaining({
          detailOrigin: expect.objectContaining({
            newsId: "news-1",
            mediaId: "media-main",
          }),
        }),
      })
    );
    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("returnTo=%2F"),
      expect.any(Object)
    );
  });

  it("resuelve rutas canónicas para opinion y news", () => {
    const { contract, navigateToPath } = setup("Foros");

    contract.openFeedDetail({ entityType: "opinion", entity: { id: "op-9", handle: "@tu_redaccion" } });
    contract.openFeedDetail({ entityType: "news", entity: { id: "news-7", handle: "@tu_redaccion" } });

    expect(navigateToPath).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/u/tu_redaccion/opinion/op-9"),
      expect.objectContaining({ state: expect.any(Object) })
    );
    expect(navigateToPath).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/u/tu_redaccion/news/news-7"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("usa scope por handle cuando la entidad tiene autor", () => {
    const { contract, navigateToPath } = setup("Inicio");

    contract.openFeedDetail({
      entityType: "news",
      entity: { id: "news-33", handle: "@tu_redaccion" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/news-33"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("prioriza scope de foro cuando el feed es forumOnly", () => {
    const { contract, navigateToPath } = setup("Foros");

    contract.openFeedDetail({
      entityType: "news",
      entity: {
        id: "news-44",
        forumOnly: true,
        forumName: "Foro Alertas Urbanas",
        handle: "@tu_redaccion",
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/foro-alertas-urbanas/news/news-44"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("Foros deriva routeContext de foro desde la entidad aunque la news tenga autor", () => {
    const { contract, navigateToPath } = setup("Foros");

    contract.openFeedDetail({
      entityType: "news",
      entity: {
        id: "forum-news-77",
        handle: "@tu_redaccion",
        forumId: "foro-tech",
        forum: { routeId: "foro-tech" },
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/f/foro-tech/news/forum-news-77"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it("Foros sin metadata de foro cae en scope de autor como fallback controlado", () => {
    const { contract, navigateToPath } = setup("Foros");

    contract.openFeedDetail({
      entityType: "news",
      entity: {
        id: "forum-news-without-forum",
        handle: "@tu_redaccion",
      },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/u/tu_redaccion/news/forum-news-without-forum"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it.each([
    ["home", "/home"],
    ["forums", "/forums/tabs/home"],
    ["lists", "/lists/lista-1"],
    ["profile:@tu_redaccion", "/@tu_redaccion/tabs/news"],
  ])("%s: cierre de media/detail retorna al origen correcto", (originViewKey, expectedPath) => {
    const detailOrigin = normalizeDetailOrigin({
      originViewKey,
      originSnapshot: baseSnapshot[originViewKey] ?? { scrollTop: 0 },
      newsId: "news-1",
      mediaId: "news-1-media-main",
    });

    expect(resolveFeedReturnPath(detailOrigin, "/home")).toBe(expectedPath);
  });


  it("closeFeedSelection prioriza originPath y mantiene aliases estrictos", () => {
    const { contract, navigateToPath } = setup("Inicio");
    const detailOrigin = normalizeDetailOrigin({
      originViewKey: "foros",
      originPath: "/history/tabs/news",
      feedSelection: { type: "news", id: "news-1", ownerViewKey: "foros", snapshot: { activeTab: "inicio" } },
    });

    expect(contract.closeFeedDetail).toBe(contract.closeFeedSelection);
    expect(contract.closeFeedMedia).toBe(contract.closeFeedSelection);

    const targetPath = contract.closeFeedSelection({ detailOrigin, fallbackPath: "/home" });

    expect(targetPath).toBe("/history/tabs/news");
    expect(navigateToPath).toHaveBeenCalledWith("/history/tabs/news", { replace: true });
  });

  it("resolveFeedReturnPath reconstruye por snapshot/owner y luego usa fallback explícito", () => {
    const reconstructed = resolveFeedReturnPath({
      feedSelection: {
        type: "news",
        id: "news-1",
        ownerViewKey: "notifications",
        snapshot: { activeTab: "menciones" },
      },
    });

    expect(reconstructed).toBe("/notifications/tabs/menciones");

    const fallbackToOwnerSection = resolveFeedReturnPath(
      {
        feedSelection: {
          type: "news",
          id: "news-1",
          ownerViewKey: "notifications",
          snapshot: {},
        },
      },
      ""
    );

    expect(fallbackToOwnerSection).toBe("/notifications/tabs/all");
  });
  it("closeFeedDetail sin detailOrigin navega al fallback", () => {
    const { contract, navigateToPath } = setup("Inicio");

    const targetPath = contract.closeFeedDetail();

    expect(targetPath).toBe("/home");
    expect(navigateToPath).toHaveBeenCalledWith("/home", { replace: true });
  });
});
