# Mock Data JSON para MongoDB

Estos archivos se han generado desde `src/mockData/**` sin modificar el codigo funcional de la app.

## Uso rapido

Cada archivo de `collections/` contiene un array JSON y se puede importar con `mongoimport --jsonArray`. Ejemplo:

```bash
mongoimport --uri "mongodb://localhost:27017/app_noticias" --collection profiles --file docs/mock-data-json/collections/profiles.json --jsonArray
```

## Notas

- Los datos con origen tipo mapa se han convertido a arrays y conservan su clave como `tabId`, `voiceId` o `handle`, segun corresponda.
- Las colecciones no incluyen campos `id` propios; MongoDB generara `_id` al importar.
- `news.json` conserva comentarios y adjuntos embebidos tal como los hidrata el mock actual.
- `metadata.json` resume fechas semilla, usuario mock actual y conteos por coleccion.
- No se ha tocado ninguna ruta, componente, repositorio ni archivo funcional de `src/`.
