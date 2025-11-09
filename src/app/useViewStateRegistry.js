import { useCallback, useState } from "react";

/**
 * Hook que centraliza el registro de estados recordados por vista. Permite
 * memorizar instantáneas (scroll, pestañas, filtros, etc.), recuperarlas en un
 * punto posterior y limpiar entradas individuales o todo el registro cuando la
 * sesión cambia.
 */
export default function useViewStateRegistry() {
  const [registry, setRegistry] = useState(() => ({}));

  /**
   * Guarda una instantánea asociada al identificador de vista proporcionado.
   * Se fusiona con los datos previos para no sobrescribir otras propiedades.
   */
  const rememberViewState = useCallback((viewId, snapshot) => {
    if (!viewId || !snapshot) {
      return;
    }

    setRegistry((previous) => {
      const previousState = previous[viewId] ?? {};
      return {
        ...previous,
        [viewId]: { ...previousState, ...snapshot },
      };
    });
  }, []);

  /**
   * Recupera la instantánea almacenada para la vista indicada o devuelve un
   * valor de respaldo cuando todavía no existe ningún registro.
   */
  const getViewState = useCallback(
    (viewId, fallback = {}) => {
      return registry[viewId] ?? fallback;
    },
    [registry]
  );

  /**
   * Elimina la instantánea almacenada para una vista concreta.
   */
  const resetViewState = useCallback((viewId) => {
    if (!viewId) {
      return;
    }

    setRegistry((previous) => {
      if (!previous[viewId]) {
        return previous;
      }

      const { [viewId]: _omitted, ...rest } = previous;
      return rest;
    });
  }, []);

  /**
   * Limpia todo el registro, útil cuando la persona usuaria cierra sesión.
   */
  const resetAllViewStates = useCallback(() => {
    setRegistry(() => ({}));
  }, []);

  return {
    rememberViewState,
    getViewState,
    resetViewState,
    resetAllViewStates,
  };
}
