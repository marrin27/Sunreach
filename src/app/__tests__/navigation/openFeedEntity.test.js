/**
 * @file Helper de navegación de aplicación: openFeedEntity.test.
 */
import openFeedEntity from "../../navigation/openFeedEntity";

describe("openFeedEntity", () => {
  it("propaga nonMediaReturnTo cuando se abre detalle desde una ruta media", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/@tu_redaccion/Foro/news/news-1/video/media-1",
      search: "",
      state: {
        returnTo: "/@tu_redaccion/Foro/news/news-1",
        nonMediaReturnTo: "/alertas-urbanas-en-tiempo-real",
        feedEntity: null,
      },
    };

    openFeedEntity({
      navigate,
      location,
      type: "news",
      id: "news-2",
    });

    expect(navigate).toHaveBeenCalledWith("/news/news-2", {
      state: {
        origin: null,
        returnTo: "/@tu_redaccion/Foro/news/news-1/video/media-1",
        nonMediaReturnTo: "/alertas-urbanas-en-tiempo-real",
        feedEntity: null,
      },
    });
  });

  it("usa la ruta actual como nonMediaReturnTo cuando no es media", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/alertas-urbanas-en-tiempo-real",
      search: "",
      state: {},
    };

    openFeedEntity({
      navigate,
      location,
      type: "news",
      id: "news-2",
    });

    expect(navigate).toHaveBeenCalledWith("/news/news-2", {
      state: {
        origin: null,
        returnTo: "/alertas-urbanas-en-tiempo-real",
        nonMediaReturnTo: "/alertas-urbanas-en-tiempo-real",
        feedEntity: null,
      },
    });
  });

  it("antepone el handle del autor para rutas news/opinion cuando no llega routeContext", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/home",
      search: "",
      state: {},
    };

    openFeedEntity({
      navigate,
      location,
      type: "opinion",
      id: "op-22",
      entity: {
        id: "op-22",
        handle: "@agenciaglobal",
      },
    });

    expect(navigate).toHaveBeenCalledWith("/@agenciaglobal/opinion/op-22", {
      state: {
        origin: null,
        returnTo: "/home",
        nonMediaReturnTo: "/home",
        feedEntity: {
          id: "op-22",
          handle: "@agenciaglobal",
        },
      },
    });
  });

  it("usa el nombre del foro cuando el contenido es forumOnly y aplica también en media viewer", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/home",
      search: "",
      state: {},
    };

    openFeedEntity({
      navigate,
      location,
      type: "news",
      id: "news-44",
      mediaId: "media-9",
      mediaType: "video",
      entity: {
        id: "news-44",
        forumOnly: true,
        forumName: "Foro Alertas Urbanas",
        handle: "@tu_redaccion",
      },
    });

    expect(navigate).toHaveBeenCalledWith("/foro+alertas+urbanas/news/news-44/video/media-9", {
      state: {
        origin: null,
        returnTo: "/home",
        nonMediaReturnTo: "/home",
        feedEntity: {
          id: "news-44",
          forumOnly: true,
          forumName: "Foro Alertas Urbanas",
          handle: "@tu_redaccion",
        },
      },
    });
  });
});
