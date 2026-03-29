/**
 * @deprecated Reubicado a src/interfaces/Following/logic/useTransientFeedback.js
 * Este hook tiene consumo único (Following) y no debe estar en shared/.
 * Mantener solo para compatibilidad progresiva durante transición.
 * Se eliminará en el siguiente refactor.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Gestiona feedback visual transitorio por entidad + clave usando timeouts.
 */
export function useTransientFeedback({ durationMs = 700 } = {}) {
  console.warn(
    "[DEPRECATED] useTransientFeedback está en shared/ pero tiene consumo único. Use src/interfaces/Following/logic/useTransientFeedback.js"
  );
  
  // Re-exportar desde la nueva ubicación
  const { useTransientFeedback: useTransientFeedbackNew } = require("../../interfaces/Following/logic/useTransientFeedback");
  return useTransientFeedbackNew({ durationMs });
}

export default useTransientFeedback;
