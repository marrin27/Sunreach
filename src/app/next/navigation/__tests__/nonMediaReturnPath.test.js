import { sanitizeNonMediaReturnPath } from "../nonMediaReturnPath";

describe("sanitizeNonMediaReturnPath", () => {
  it("convierte rutas de media scoped a detalle scoped", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath: "/@radardeportivo/news/news-2/photo/news-2-media-main",
      fallbackPath: "/news/news-2",
      entityType: "news",
      entityId: "news-2",
    });

    expect(result).toBe("/@radardeportivo/news/news-2");
  });

  it("limpia query media/returnTo/nonMediaReturnTo cuando la ruta ya es detalle", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath:
        "/@radardeportivo/news/news-2?media=news-2-media-main&returnTo=%2Ffoo&nonMediaReturnTo=%2Fbar&tab=latest",
      fallbackPath: "/news/news-2",
    });

    expect(result).toBe("/@radardeportivo/news/news-2?tab=latest");
  });

  it("usa fallback cuando candidatePath no es seguro", () => {
    const result = sanitizeNonMediaReturnPath({
      candidatePath: "javascript:alert(1)",
      fallbackPath: "/news/news-2",
    });

    expect(result).toBe("/news/news-2");
  });
});
