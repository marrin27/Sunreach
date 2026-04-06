Para una red social tipo X/Bluesky/Threads centrada en noticias, la accesibilidad no es opcional: afecta directamente a usabilidad, retención y cumplimiento (WCAG 2.1/2.2). Te estructuro **qué implementar**, **por qué**, y **cómo encaja con tu arquitectura actual (React + routing + feed)**.

---

# 1. PRINCIPIOS BASE (lo que debe cumplir todo)

Antes de features concretas:

* **Perceptible** → contenido visible/escuchable
* **Operable** → usable con teclado, lector, etc.
* **Comprensible** → interfaz clara
* **Robusto** → compatible con tecnologías asistivas

Esto se traduce en cumplir **W3C WCAG 2.1 AA mínimo**.

---

# 2. OPCIONES DE ACCESIBILIDAD CLAVE (para tu tipo de app)

## 2.1 VISUALES (CRÍTICAS en redes sociales)

### ✔️ Modo alto contraste

* Mejora legibilidad en feeds densos
* Especialmente importante en timelines

**Implementación:**

* Tema CSS alternativo (variables)

```css
:root {
  --bg: #ffffff;
  --text: #111;
}

[data-theme="high-contrast"] {
  --bg: #000;
  --text: #fff;
}
```

---

### ✔️ Tamaño de texto dinámico

* Usuarios con baja visión

```css
html {
  font-size: var(--font-scale, 16px);
}
```

Control en settings:

```js
document.documentElement.style.setProperty('--font-scale', '18px');
```

---

### ✔️ Reducir animaciones

* Evita mareos / problemas cognitivos

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 2.2 CONTENIDO (muy importante en tu caso)

### ✔️ Texto alternativo en imágenes (ALT)

Tu app tiene:

* noticias
* fotos
* thumbnails

Debes permitir:

* ALT automático (IA o fallback)
* ALT manual por usuario

Ejemplo:

```jsx
<img src={img} alt={description || "Imagen de la noticia"} />
```

---

### ✔️ Subtítulos en vídeo

* Para contenido tipo “media viewer”

Relaciona con tu sistema de rutas de media:


Ahí ya manejas:

```js
/news/:id/video/:mediaId
```

→ Añadir:

* `track kind="captions"`

---

### ✔️ Lectura automática (Text-to-Speech)

Clave en apps de noticias

Ejemplo:

```js
const utterance = new SpeechSynthesisUtterance(text);
speechSynthesis.speak(utterance);
```

---

## 2.3 NAVEGACIÓN (MUY IMPORTANTE en tu arquitectura)

Tu app usa React Router:


Y navegación estructurada:


Esto permite accesibilidad potente:

---

### ✔️ Navegación por teclado (TAB)

* Sidebar (`NAV_ITEMS`)
* Feed
* Comentarios

Ejemplo correcto:

```jsx
<button tabIndex={0}>Like</button>
```

---

### ✔️ Skip links (saltar contenido)

Muy importante en feeds largos

```html
<a href="#main" class="skip-link">Saltar al contenido</a>
```

---

### ✔️ Focus management (CRÍTICO en SPA)

Cuando navegas a:

* `/news/:id`
* `/@user`

Tu componente:
FeedEntityRoute

Debe hacer:

```js
useEffect(() => {
  document.getElementById("main").focus();
}, []);
```

---

## 2.4 INTERACCIÓN

### ✔️ Botones accesibles

Ejemplo:

```jsx
<button aria-label="Dar like">❤️</button>
```

---

### ✔️ Estados ARIA

Para:

* loading
* notificaciones
* modales

```jsx
<div aria-live="polite">
  Nueva notificación
</div>
```

---

### ✔️ Formularios accesibles

```jsx
<label htmlFor="comment">Comentario</label>
<input id="comment" />
```

---

## 2.5 FUNCIONALIDADES ESPECÍFICAS PARA TU APP

Esto es lo que marca la diferencia en redes sociales:

---

### ✔️ Control de densidad del feed

* Compacto / cómodo / ampliado

---

### ✔️ Filtrado de contenido sensible

* Reduce estímulos

---

### ✔️ Pausar autoplay de vídeos

Muy importante en tu sistema de media

---

### ✔️ Modo lectura (tipo Medium)

* Solo texto + tipografía optimizada

---

### ✔️ Notificaciones accesibles

Relaciona con:

```js
/notifications
```

Debe incluir:

* ARIA live regions
* no depender solo de color

---

# 3. OPCIONES EN SETTINGS (lo que deberías exponer)

Panel de accesibilidad:

* Tamaño de texto
* Contraste
* Reducir animaciones
* Autoplay ON/OFF
* Lectura automática
* Mostrar ALT automáticamente
* Densidad de feed

---

# 4. INTEGRACIÓN CON TU ARQUITECTURA ACTUAL

Tu app tiene:

* Routing complejo (scoped routes)
* Feed dinámico
* Media viewer

Esto implica:

### 🔹 Persistencia

Guardar settings en:

* contexto global (AppProviders)


→ Añadir:

```js
AccessibilityProvider
```

---

### 🔹 Aplicación global

Ejemplo:

```jsx
<body data-theme={theme} data-motion={motion}>
```

---

### 🔹 Integración con navegación

Tu helper:
openFeedEntity

Debe respetar:

* focus
* contexto accesible
* retorno correcto (`returnTo` ya lo tienes bien)

---

# 5. PRIORIDAD REAL (orden recomendado)

Si quieres hacerlo bien sin perder tiempo:

### Fase 1 (obligatorio)

* ALT en imágenes
* teclado completo
* focus management
* contraste
* labels ARIA

### Fase 2 (muy recomendable)

* tamaño texto
* reducir animaciones
* captions vídeo
* skip links

### Fase 3 (pro nivel)

* TTS
* modo lectura
* densidad feed
* personalización avanzada

---

# 6. ERROR COMÚN (evítalo)

Muchos hacen:

* “añadir dark mode” → NO es accesibilidad
* “poner aria-labels sin sentido” → peor que nada
* “ignorar focus en SPA” → rompe lectores

---

# 7. CONCLUSIÓN

Para una red social como la tuya, la accesibilidad clave no es solo visual:

* navegación (SPA → foco crítico)
* contenido multimedia (ALT + captions)
* control del usuario (densidad, autoplay)
* coherencia en routing (ya tienes buena base)

---

Si quieres, en el siguiente paso puedo:

* diseñarte el **AccessibilityProvider completo en React**
* o darte **checklist WCAG aplicado directamente a tu código actual**
