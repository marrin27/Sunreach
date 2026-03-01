# EntityEditorModal form renderer

`EntityEditorForm` permite construir formularios del editor con una configuración declarativa y mantener el estilo unificado de `EntityEditorModal/parts`.

## Caso estándar (default first)

Para campos comunes no necesitas pasar clases manuales.

```jsx
import { EntityEditorForm } from "./EntityEditorModal";

const fields = [
  {
    id: "list-title",
    type: "text",
    label: "Título",
    value: values.name,
    onChange: (event) => setValues({ ...values, name: event.target.value }),
    maxLength: 80,
    errorText: !values.name?.trim() ? "El titulo no se puede dejar vacio." : "",
  },
  {
    id: "list-description",
    type: "textarea",
    label: "Descripción",
    value: values.description,
    onChange: (event) => setValues({ ...values, description: event.target.value }),
    maxLength: 280,
  },
  {
    id: "list-visibility",
    type: "radio",
    label: "Privacidad",
    value: values.visibility,
    onChange: (event) => setValues({ ...values, visibility: event.target.value }),
    options: [
      { id: "public", value: "public", label: "Pública" },
      { id: "private", value: "private", label: "Privada" },
    ],
  },
];

<EntityEditorForm fields={fields} />;
```

## Presets semánticos de layout

`layout` acepta presets de alto nivel para evitar clases directas en consumidores:

- `"standard"`
- `"afterMedia"`
- `"fullBleed"`
- `"compact"`

```jsx
const fields = [
  {
    id: "profile-display-name",
    type: "text",
    label: "Nombre",
    value: profile.displayName,
    onChange: handleNameChange,
    layout: "afterMedia",
  },
];
```

## Escape hatch (uso avanzado)

`layout.customClassName` se mantiene solo para casos excepcionales y de uso avanzado.

```jsx
const fields = [
  {
    id: "advanced-field",
    type: "text",
    label: "Campo avanzado",
    value: draft.value,
    onChange: handleChange,
    layout: {
      layoutVariant: "fullBleed",
      customClassName: styles.experimentalSpacing,
    },
  },
];
```

## Caso con override completo

`EntityEditorForm` soporta override por campo (`render`) y bloques especiales (`beforeFields` y `afterFields`), además de `children` para compatibilidad progresiva.

```jsx
<EntityEditorForm
  beforeFields={<MediaEditor />}
  fields={[
    {
      id: "name",
      type: "text",
      label: "Nombre",
      value: profile.displayName,
      onChange: handleNameChange,
      layout: "afterMedia",
    },
    {
      id: "custom",
      type: "text",
      render: () => <CustomBlock />,
    },
  ]}
  afterFields={<TagsEditor />}
>
  <LegacyManualBlock />
</EntityEditorForm>
```
