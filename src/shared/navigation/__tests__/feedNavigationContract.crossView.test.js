import {
  createFeedNavigationContract,
  normalizeDetailOrigin,
  resolveFeedReturnPath,
} from "../feedNavigationContract";

describe("feedNavigationContract cross-view regression", () => {
  const baseSnapshot = {
    home: { scrollTop: 180, selectedNewsId: null },
    foros: { activeTab: "inicio", scrollTop: 120, selectedNewsId: null },
    lists: { activeListId: "lista-1", scrollTop: 340, selectedNewsId: null },
    "profile:@tu_redaccion": { activeTab: "news", scrollTop: 260, selectedNewsId: null },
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
    ["Home", "Inicio", null, "home", "/news/news-1"],
    ["Foros", "Foros", null, "foros", "/news/news-1"],
    ["Listas", "Listas", null, "lists", "/news/news-1"],
    ["Perfil", "Perfil", "@tu_redaccion", "profile:@tu_redaccion", "/news/news-1"],
  ])(
    "%s: primer click abre detalle canónico y preserva origin snapshot",
    (_label, section, handle, expectedOriginKey, expectedPath) => {
      const { contract, navigateToPath, rememberViewState } = setup(section, handle);

      const detailOrigin = contract.openFeedDetail({
        entityType: "news",
        entity: { id: "news-1" },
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
          selectedNewsId: "news-1",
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
      entity: { id: "news-1" },
      options: { mediaId: "media-main" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/news/news-1/photo/media-main"),
      expect.objectContaining({
        state: expect.objectContaining({
          detailOrigin: expect.objectContaining({
            newsId: "news-1",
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

  it("usa scope por handle cuando la entidad tiene autor", () => {
    const { contract, navigateToPath } = setup("Inicio");

    contract.openFeedDetail({
      entityType: "news",
      entity: { id: "news-33", handle: "@tu_redaccion" },
    });

    expect(navigateToPath).toHaveBeenCalledWith(
      expect.stringContaining("/@tu_redaccion/news/news-33"),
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
      expect.stringContaining("/foro+alertas+urbanas/news/news-44"),
      expect.objectContaining({ state: expect.any(Object) })
    );
  });

  it.each([
    ["home", "/home"],
    ["foros", "/foros/tab/inicio"],
    ["lists", "/listas/lista-1"],
    ["profile:@tu_redaccion", "/@tu_redaccion/tab/news"],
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
      originPath: "/historial/tab/news",
      feedSelection: { type: "news", id: "news-1", ownerViewKey: "foros", snapshot: { activeTab: "inicio" } },
    });

    expect(contract.closeFeedDetail).toBe(contract.closeFeedSelection);
    expect(contract.closeFeedMedia).toBe(contract.closeFeedSelection);

    const targetPath = contract.closeFeedSelection({ detailOrigin, fallbackPath: "/home" });

    expect(targetPath).toBe("/historial/tab/news");
    expect(navigateToPath).toHaveBeenCalledWith("/historial/tab/news");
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

    expect(reconstructed).toBe("/notificaciones/tab/menciones");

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

    expect(fallbackToOwnerSection).toBe("/notificaciones/tab/todos");
  });
  it("closeFeedDetail sin detailOrigin navega al fallback", () => {
    const { contract, navigateToPath } = setup("Inicio");

    const targetPath = contract.closeFeedDetail();

    expect(targetPath).toBe("/home");
    expect(navigateToPath).toHaveBeenCalledWith("/home");
  });
});
