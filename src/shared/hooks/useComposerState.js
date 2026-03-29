/**
 * @deprecated Reubicado a src/interfaces/Home/logic/useComposerState.js
 * Este hook tiene consumo único (Home) y no debe estar en shared/.
 * Mantener solo para compatibilidad progresiva durante transición.
 * Se eliminará en el siguiente refactor.
 */

import { useCallback, useEffect } from "react";

import useModalState from "./useModalState";

/**
 * Centraliza el estado del compositor (global/in-line): apertura, preset y
 * sincronización con intents externos.
 *
 * Contrato esperado de `onPublish`:
 * - Debe resolver con la entidad creada (`news` u `opinion`) o `null`.
 * - `publishComposer` devuelve ese valor para que la UI confirme publicación.
 */
export function useComposerState({
  shouldOpen = false,
  presetNews = null,
  onIntentHandled,
  onClosed,
  onPublish,
} = {}) {
  console.warn(
    "[DEPRECATED] useComposerState está en shared/ pero tiene consumo único. Use src/interfaces/Home/logic/useComposerState.js"
  );
  
  // Re-exportar desde la nueva ubicación
  const { useComposerState: useComposerStateNew } = require("../../interfaces/Home/logic/useComposerState");
  return useComposerStateNew({
    shouldOpen,
    presetNews,
    onIntentHandled,
    onClosed,
    onPublish,
  });
}

export default useComposerState;
