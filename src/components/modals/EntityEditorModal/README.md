# EntityEditorModal form renderer

`EntityEditorForm` tiene una vía principal única para formularios estándar: `fields`.

## Happy path (usar siempre primero)

```jsx
import { EntityEditorForm } from "./EntityEditorModal";

const fields = [
  {
    id: "list-title",
    type: "text",
    label: "Título",
    value: values.name,
    onChange: (event) => setValues((prev) => ({ ...prev, name: event.target.value })),
    maxLength: 80,
    layout: "afterMedia",
    errorText: !values.name?.trim() ? "El titulo no se puede dejar vacio." : "",
  },
  {
    id: "list-description",
    type: "textarea",
    label: "Descripción",
    value: values.description,
    onChange: (event) => setValues((prev) => ({ ...prev, description: event.target.value })),
    maxLength: 280,
  },
  {
    id: "list-visibility",
    type: "radio",
    label: "Privacidad",
    value: values.visibility,
    onChange: (event) => setValues((prev) => ({ ...prev, visibility: event.target.value })),
    options: [
      { id: "public", value: "public", label: "Pública" },
      { id: "private", value: "private", label: "Privada" },
    ],
  },
];

<EntityEditorForm fields={fields} />;
```

## Layout unificado

`layout` acepta solo presets `string`:

- `"standard"`
- `"afterMedia"`
- `"fullBleed"`
- `"compact"`

Si necesitas una clase puntual, usa `customClassName` como override explícito del campo.

```jsx
{
  id: "advanced-field",
  type: "text",
  label: "Campo",
  value: draft.value,
  onChange: handleChange,
  layout: "fullBleed",
  customClassName: styles.experimentalSpacing,
}
```

## Overrides avanzados/transitorios

- `render` (por campo) es **avanzado/transitorio**.
- `children` (en `EntityEditorForm`) es **avanzado/transitorio**.

No usar `render` ni `children` en nuevos modales salvo casos excepcionales donde `fields` no cubra el requerimiento.

`beforeFields` y `afterFields` se reservan para bloques estructurales especiales (por ejemplo, editores de media fuera del flujo normal de inputs).
