/**
 * Calcula el ancho de la barra de scroll nativa del sistema creando un
 * contenedor temporal con overflow y devolviendo la diferencia entre su ancho
 * total y el ancho interior disponible. Este valor nos permite reservar el
 * espacio que antes ocupaba el scroll externo para que el layout no "salte"
 * cuando se oculta.
 */
const computeScrollbarWidth = () => {
  const probe = document.createElement("div");
  probe.style.width = "100px";
  probe.style.height = "100px";
  probe.style.position = "absolute";
  probe.style.top = "-9999px";
  probe.style.overflowY = "scroll";
  probe.style.direction = "rtl";

  document.body.appendChild(probe);
  const width = probe.offsetWidth - probe.clientWidth;
  document.body.removeChild(probe);

  return width;
};

/**
 * Aplica el relleno lateral necesario para que las interfaces mantengan el
 * mismo ancho visible que tenían cuando el scroll externo era visible. El
 * cálculo se ejecuta al cargar la aplicación y cada vez que cambia el tamaño
 * del viewport para cubrir cambios en la densidad de píxeles o el modo tablet.
 */
let isInitialized = false;

export const initializeScrollbarCompensation = () => {
  if (isInitialized) {
    return;
  }

  isInitialized = true;

  const updateCompensation = () => {
    const width = computeScrollbarWidth();
    document.documentElement.style.setProperty(
      "--scrollbar-compensation",
      `${width}px`
    );
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      updateCompensation();
      window.addEventListener("resize", updateCompensation);
    });
    return;
  }

  updateCompensation();
  window.addEventListener("resize", updateCompensation);
};
