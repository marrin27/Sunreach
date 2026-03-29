/**
 * @deprecated Reubicado a src/interfaces/Profile/logic/useFollowState.js
 * Este hook tiene consumo único (Profile) y no debe estar en shared/.
 * Mantener solo para compatibilidad progresiva durante transición.
 * Se eliminará en el siguiente refactor.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook reutilizable para gestionar el estado de seguir/notificaciones de un
 * único perfil. Está pensado para usarse por vistas que manejan un solo perfil
 * (Profile, ProfileDetail, etc.).
 */
export function useFollowState(profileInitialFollowing = false, profileNotificationsEnabled = false) {
  console.warn(
    "[DEPRECATED] useFollowState está en shared/ pero tiene consumo único. Use src/interfaces/Profile/logic/useFollowState.js"
  );
  
  // Re-exportar desde la nueva ubicación
  const { useFollowState: useFollowStateNew } = require("../../interfaces/Profile/logic/useFollowState");
  return useFollowStateNew(profileInitialFollowing, profileNotificationsEnabled);
}
