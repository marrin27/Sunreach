# Unificación de FeedItemMediaGrid y FeedDetailMiniMediaGrid

## Objetivo
Reutilizar `FeedItemMediaGrid` como implementación compartida de medios de card y detail, eliminar `FeedDetailMiniMediaGrid`, compartir imagen/vídeo y conservar los CSS visuales de cada contexto.

## Decisiones cerradas
- Mantener la ruta y el nombre `FeedItemMediaGrid`; no crear un componente nuevo.
- El grid renderiza directamente `FeedVideoPlayer`; eliminar `renderVideo` de su API.
- Mantener `onMediaSelect(event, index)` como contrato. Detail adapta el callback a su payload de `mediaItem`.
- Normalizar: máximo 4 elementos, keys estables, `loading="lazy"`, alt de imagen vacío cuando no hay texto (el botón conserva `aria-label`), y alt de vídeo `item.alt ?? "Post video"`.
- Mantener presentación separada mediante clases CSS de card y detail.

## Contrato de clases
Ampliar `mediaClasses` con `singleMediaButton`:
- `singleMedia`: wrapper del vídeo individual.
- `singleMediaButton`: botón de la imagen individual.
- Conservar `container`, `containerGrid`, `mediaGrid`, `mediaGridItem`, `mediaGridButton` y `mediaGridCountClass(count)`.
- `containerGrid` será opcional para detail.

## Cambios previstos
1. Revisar el diff actual y construir sobre los cambios existentes sin tocar archivos no relacionados.
2. Actualizar `FeedItemMediaGrid.jsx`:
   - importar `FeedVideoPlayer`;
   - calcular `visibleItems = mediaItems.slice(0, 4)` una sola vez;
   - renderizar imágenes con evento/índice, `aria-label`, alt normalizado y lazy loading;
   - renderizar vídeos con `source`, `poster`, `alt`, `objectFit`, `variant="inline"`, `controlsVariant`, estado inicial y callbacks de reproducción;
   - usar `getItemKey(item, index) ?? item.id ?? item.url ?? media-item-${index}`.
3. Actualizar los contratos `mediaClasses` de news/opinion y crear el contrato de detail con las clases `miniMedia*`; no mezclar CSS modules.
4. Simplificar `FeedItemBody.jsx`: eliminar `FeedVideoPlayer` y `renderVideo`; pasar `mediaPlaybackState` y `onMediaPlaybackStateChange` al grid.
5. Simplificar `FeedDetailSection.jsx`: eliminar `FeedDetailMiniMediaGrid` y su import de `FeedVideoPlayer`; usar el grid compartido con `controlsVariant={isCompact ? "label" : "full"}` y un wrapper que convierta `(event, index)` en el `mediaItem` esperado por detail.
6. Añadir pruebas del grid para vacío, 1/2/3/4+ elementos, imágenes, vídeo, callback, lazy/alt, keys, clases de conteo y estado de reproducción.
7. Añadir/actualizar pruebas de card body y detail section para verificar que ya no existe la reimplementación local y que la propagación de reproducción/controles llega al grid.

## Validación
- Ejecutar pruebas específicas de medios y la suite completa de `src/components/feeds`.
- Ejecutar `npm run lint`, `npm run build` y `git diff --check`.
- Validar visualmente card y detail con 1, 2, 3 y 4+ medios, imagen/vídeo, y detail compacto/no compacto; comprobar que el cambio de lazy loading no altera el layout esperado.

## Riesgos
- Detail pasará a usar lazy loading y un fallback de alt normalizado; requiere revisión visual/performance.
- `FeedVideoPlayer` tiene tamaño inline propio; conservar las clases wrapper actuales para evitar cambios de layout.
- Hay cambios sin commit en feeds; no sobrescribir cambios ajenos.
