import openFeedEntity from "./openFeedEntity";

describe("openFeedEntity", () => {
  it("propaga nonMediaReturnTo cuando se abre detalle desde una ruta media", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/@tu_redaccion/Foro/news/news-1/video/media-1",
      search: "",
      state: {
        returnTo: "/@tu_redaccion/Foro/news/news-1",
        nonMediaReturnTo: "/forums/inicio/foro-alertas-urbanas",
        entitySnapshot: null,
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
        nonMediaReturnTo: "/forums/inicio/foro-alertas-urbanas",
        entitySnapshot: null,
      },
    });
  });

  it("usa la ruta actual como nonMediaReturnTo cuando no es media", () => {
    const navigate = jest.fn();
    const location = {
      pathname: "/forums/inicio/foro-alertas-urbanas",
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
        returnTo: "/forums/inicio/foro-alertas-urbanas",
        nonMediaReturnTo: "/forums/inicio/foro-alertas-urbanas",
        entitySnapshot: null,
      },
    });
  });
});
