import { renderHook } from "@testing-library/react";
import { useShellProps } from "../useShellProps";

describe("useShellProps", () => {
  function createDeps(overrides = {}) {
    return {
      activeSection: "Foros",
      resolvedActiveSection: "Foros",
      activeTrendId: null,
      activeProfileHandle: "ana",
      profileFallbackData: null,
      profileReturnInfo: null,
      normalizeProfileHandle: (value) => value,
      currentProfileHandle: "yo",
      composerController: {
        pendingComposer: false,
        composerReturnInfo: null,
        handleRequestAddNews: jest.fn(),
      },
      navigationController: {
        handleNavigateSection: jest.fn(),
        handleSubmitGlobalSearch: jest.fn(),
        handlePrefillExploreSearch: jest.fn(),
        pendingSearchQuery: null,
        pendingExploreSearchInput: null,
        handlePendingSearchHandled: jest.fn(),
        handlePendingExploreSearchInputHandled: jest.fn(),
        handleExploreSearchExit: jest.fn(),
      },
      handleLogout: jest.fn(),
      handleOpenOwnProfile: jest.fn(),
      handleOpenProfile: jest.fn(),
      handleCloseProfile: jest.fn(),
      resetProfileNavigation: jest.fn(),
      navigateToPath: jest.fn(),
      rememberViewState: jest.fn(),
      getViewState: jest.fn((_, fallback) => fallback),
      ...overrides,
    };
  }

  it("expone wiring del shell", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    expect(result.current.appShellValue.activeSection).toBe("Foros");
    expect(result.current.appShellValue.onLogout).toBe(deps.handleLogout);
    expect(typeof result.current.interactionHandlers.openPostDetail).toBe("function");
  });

  it("recuerda estado correcto al abrir detalle de post desde Foros", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-1" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/post/post-1", {
      state: {
        detailOrigin: {
          originViewKey: "foros",
          originSnapshot: {
            activeTab: "inicio",
            scrollTop: 0,
            activeForumId: null,
            selectedOpinionId: null,
            selectedNewsId: null,
            selectedPostId: "post-1",
          },
          postId: "post-1",
        },
      },
    });
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", {
      activeTab: "inicio",
      scrollTop: 0,
      activeForumId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
      selectedPostId: "post-1",
    });
  });
  it("navega al recurso de opinión al abrir detalle", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openOpinionDetail({ id: "opinion-1" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/opinion/opinion-1", {
      state: {
        detailOrigin: expect.objectContaining({
          originViewKey: "foros",
          opinionId: "opinion-1",
        }),
      },
    });
    expect(deps.rememberViewState).toHaveBeenCalledWith("foros", expect.objectContaining({
      selectedOpinionId: "opinion-1",
      selectedNewsId: null,
    }));
  });


  it("incluye mediaId en la ruta del post cuando se abre desde miniatura", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-1" }, { mediaId: "post-1-media-main" });

    expect(deps.navigateToPath).toHaveBeenCalledWith("/post/post-1?media=post-1-media-main", {
      state: {
        detailOrigin: {
          originViewKey: "foros",
          originSnapshot: {
            activeTab: "inicio",
            scrollTop: 0,
            activeForumId: null,
            selectedOpinionId: null,
            selectedNewsId: null,
            selectedPostId: "post-1",
            selectedMediaId: "post-1-media-main",
          },
          postId: "post-1",
          mediaId: "post-1-media-main",
        },
      },
    });
  });

  it("incluye mediaId en la ruta de opinión cuando se abre desde miniatura", () => {
    const deps = createDeps();

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openOpinionDetail(
      { id: "opinion-1" },
      { mediaId: "opinion-1-media-main" }
    );

    expect(deps.navigateToPath).toHaveBeenCalledWith("/opinion/opinion-1?media=opinion-1-media-main", {
      state: {
        detailOrigin: expect.objectContaining({
          originViewKey: "foros",
          opinionId: "opinion-1",
          mediaId: "opinion-1-media-main",
        }),
      },
    });
  });


  it("guarda origen explore-search para detalle post", () => {
    const deps = createDeps({
      activeSection: "Explorar",
      resolvedActiveSection: "Explorar",
      getViewState: jest.fn(() => ({ activeTab: "top", searchQuery: "ia", scrollTop: 210 })),
    });

    const { result } = renderHook(() => useShellProps(deps));

    result.current.interactionHandlers.openPostDetail({ id: "post-77" });

    expect(deps.rememberViewState).toHaveBeenCalledWith("explore-search", {
      activeTab: "top",
      searchQuery: "ia",
      scrollTop: 210,
      selectedPostId: "post-77",
    });
  });

  it("guarda origen historial/listas/profile con snapshot completo", () => {
    const historyDeps = createDeps({
      activeSection: "Historial",
      resolvedActiveSection: "Historial",
      getViewState: jest.fn(() => ({ activeTab: "personas", scrollTop: 333, selectedPostId: null })),
    });
    const { result: historyResult } = renderHook(() => useShellProps(historyDeps));
    historyResult.current.interactionHandlers.openPostDetail({ id: "post-h" });
    expect(historyDeps.rememberViewState).toHaveBeenCalledWith("history", {
      activeTab: "personas",
      scrollTop: 333,
      selectedPostId: "post-h",
    });

    const listsDeps = createDeps({
      activeSection: "Listas",
      resolvedActiveSection: "Listas",
      getViewState: jest.fn(() => ({ activeListId: "lista-9", scrollTop: 90 })),
    });
    const { result: listsResult } = renderHook(() => useShellProps(listsDeps));
    listsResult.current.interactionHandlers.openPostDetail({ id: "post-l" });
    expect(listsDeps.rememberViewState).toHaveBeenCalledWith("lists", {
      activeListId: "lista-9",
      scrollTop: 90,
      selectedPostId: "post-l",
    });

    const profileDeps = createDeps({
      activeSection: "Perfil",
      resolvedActiveSection: "Perfil",
      activeProfileHandle: "@ana",
      getViewState: jest.fn(() => ({ activeTab: "respuestas", scrollTop: 87, selectedOpinionId: "op-1" })),
    });
    const { result: profileResult } = renderHook(() => useShellProps(profileDeps));
    profileResult.current.interactionHandlers.openPostDetail({ id: "post-p" });
    expect(profileDeps.rememberViewState).toHaveBeenCalledWith("profile:@ana", {
      activeTab: "respuestas",
      scrollTop: 87,
      selectedOpinionId: "op-1",
      selectedPostId: "post-p",
    });
  });

  it("usa la misma secuencia de navegación y selección para Home/Foros/Listas/Perfil", () => {
    const cases = [
      {
        section: "Home",
        expectedViewKey: "home",
        expectedSnapshot: { scrollTop: 0, selectedPostId: "post-u", selectedMediaId: null },
      },
      {
        section: "Foros",
        expectedViewKey: "foros",
        expectedSnapshot: {
          activeTab: "inicio",
          scrollTop: 0,
          activeForumId: null,
          selectedOpinionId: null,
          selectedNewsId: null,
          selectedPostId: "post-u",
        },
      },
      {
        section: "Listas",
        expectedViewKey: "lists",
        expectedSnapshot: { activeListId: null, scrollTop: 0, selectedPostId: "post-u" },
      },
      {
        section: "Perfil",
        expectedViewKey: "profile:ana",
        expectedSnapshot: { activeTab: "posts", scrollTop: 0, selectedOpinionId: null, selectedPostId: "post-u" },
      },
    ];

    cases.forEach(({ section, expectedViewKey, expectedSnapshot }) => {
      const deps = createDeps({
        activeSection: section,
        resolvedActiveSection: section,
      });
      const { result } = renderHook(() => useShellProps(deps));

      result.current.interactionHandlers.openPostDetail({ id: "post-u" });

      expect(deps.navigateToPath).toHaveBeenCalledWith("/post/post-u", {
        state: {
          detailOrigin: {
            originViewKey: expectedViewKey,
            originSnapshot: expectedSnapshot,
            postId: "post-u",
          },
        },
      });
      expect(deps.rememberViewState).toHaveBeenCalledWith(expectedViewKey, expectedSnapshot);
    });
  });

});
