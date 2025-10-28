/**
 * Devuelve `true` si el entorno dispone de una función nativa compatible con
 * `requestAnimationFrame`. Este check evita errores al ejecutar la función en
 * entornos de pruebas o durante el renderizado en el servidor.
 */
function hasNativeAnimationFrame() {
  return typeof requestAnimationFrame === "function";
}

/**
 * Programa una llamada asíncrona respetando el ciclo de repintado del navegador.
 * En navegadores modernos se apoya en `requestAnimationFrame`; como alternativa
 * se recurre a `setTimeout` para mantener la compatibilidad.
 */
function scheduleFrame(callback) {
  if (hasNativeAnimationFrame()) {
    return requestAnimationFrame(callback);
  }

  return setTimeout(callback, 16);
}

/**
 * Cancela una llamada programada mediante `scheduleFrame`. Se encarga de elegir
 * la función adecuada en función de la API utilizada previamente.
 */
function cancelScheduledFrame(handle) {
  if (hasNativeAnimationFrame()) {
    cancelAnimationFrame(handle);
    return;
  }

  clearTimeout(handle);
}

/**
 * Restaura la posición vertical de un contenedor desplazable sin alterar su
 * comportamiento de scroll suave. La llamada se aplaza un frame para asegurarse
 * de que el navegador haya aplicado los estilos antes de modificar `scrollTop`.
 *
 * @param {HTMLElement | null} node Contenedor cuyo scroll debe recuperarse.
 * @param {number} targetTop Posición vertical deseada en píxeles.
 * @param {object} [options]
 * @param {number} [options.threshold=1] Diferencia mínima aceptable para evitar
 *   escrituras innecesarias sobre `scrollTop`.
 * @param {(appliedTop: number) => void} [options.onRestored] Callback opcional
 *   que recibe la posición final aplicada tras la restauración.
 * @returns {() => void} Función de limpieza que cancela la restauración si el
 *   efecto se desmonta antes de ejecutarse.
 */
export function restoreScrollPosition(
  node,
  targetTop = 0,
  { threshold = 1, onRestored } = {}
) {
  if (!node) {
    return () => {};
  }

  const sanitizedTarget = Math.max(targetTop ?? 0, 0);
  const currentScrollTop = node.scrollTop ?? 0;

  if (Math.abs(currentScrollTop - sanitizedTarget) <= threshold) {
    onRestored?.(currentScrollTop);
    return () => {};
  }

  let isCancelled = false;
  const frameHandle = scheduleFrame(() => {
    if (isCancelled) {
      return;
    }

    if (typeof node.scrollTo === "function") {
      node.scrollTo({ top: sanitizedTarget, behavior: "auto" });
    } else {
      node.scrollTop = sanitizedTarget;
    }

    onRestored?.(node.scrollTop ?? sanitizedTarget);
  });

  return () => {
    isCancelled = true;
    cancelScheduledFrame(frameHandle);
  };
}
