# 🚀 App Noticias - La Plataforma Definitiva para Compartir y Discutir Noticias

[![Next.js](https://img.shields.io/badge/Next.js-16.2.2-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-blue)](https://reactjs.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC)](https://tailwindcss.com/)
[![Jest](https://img.shields.io/badge/Jest-30.2.0-C21325)](https://jestjs.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **App Noticias** es una aplicación web revolucionaria construida con Next.js y React, diseñada para conectar a lectores apasionados con el mundo de las noticias. Ofrece una experiencia inmersiva donde puedes explorar, seguir, discutir y organizar noticias en foros dinámicos, listas personalizadas y feeds personalizados. Inspirada en las mejores prácticas de redes sociales y plataformas de contenido, combina velocidad, modularidad y una interfaz intuitiva para mantenerte informado y conectado.

## 🌟 Características Principales

| Característica | Descripción |
|---------------|-------------|
| 🔍 **Explorar** | Descubre noticias trending y fuentes destacadas en tiempo real. |
| 👥 **Siguiendo** | Sigue perfiles y mantén un feed personalizado de tus intereses. |
| 🏛️ **Foros** | Participa en discusiones profundas sobre temas específicos. |
| 📜 **Listas** | Crea y gestiona listas curadas de noticias por temas o autores. |
| 🔔 **Notificaciones** | Recibe alertas sobre interacciones, menciones y actualizaciones. |
| 📊 **Historial** | Revisa tu actividad y vuelve a noticias anteriores fácilmente. |
| 🔒 **Perfiles** | Gestiona tu identidad, biografía y conexiones sociales. |
| ⚙️ **Configuración** | Personaliza tu experiencia con opciones avanzadas. |
| 🌐 **Responsive** | Diseño adaptativo que funciona perfectamente en desktop y móvil. |
| 🚀 **Rendimiento** | Optimizado con Next.js para cargas ultrarrápidas y SEO excelente. |

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 16, React 19, TailwindCSS
- **Testing**: Jest, React Testing Library
- **Internacionalización**: Sistema i18n personalizado
- **Estado**: Context API y hooks personalizados
- **Navegación**: Sistema de rutas dinámicas con Next.js
- **Estilos**: CSS Modules y TailwindCSS para consistencia
- **Mock Data**: Datos simulados para desarrollo y pruebas

## 📦 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ instalado
- npm o yarn

### Pasos de Instalación

1. **Clona el repositorio**:
   ```bash
   git clone https://github.com/marrin27/app_noticias.git
   cd app_noticias
   ```

2. **Instala dependencias**:
   ```bash
   npm install
   ```

3. **Configura variables de entorno** (opcional):
   Crea un archivo `.env.local` en la raíz con configuraciones personalizadas.

4. **Ejecuta en modo desarrollo**:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

5. **Construye para producción**:
   ```bash
   npm run build
   npm start
   ```

## 🎯 Uso

### Navegación Principal
- **Inicio**: Feed principal con noticias destacadas.
- **Explorar**: Busca y descubre contenido nuevo.
- **Siguiendo**: Tu feed personalizado.
- **Foros**: Únete a discusiones temáticas.
- **Listas**: Gestiona colecciones de noticias.
- **Notificaciones**: Mantente al día con interacciones.

### Funcionalidades Avanzadas
- **Búsqueda Global**: Encuentra noticias, perfiles o foros instantáneamente.
- **Modo Oscuro**: Interfaz adaptable a tus preferencias.
- **Comentarios y Reacciones**: Interactúa con el contenido de manera rica.
- **Listas Colaborativas**: Comparte y colabora en listas de noticias.

## 🏗️ Arquitectura del Proyecto

```
src/
├── application/          # Lógica de aplicación y navegación
├── components/           # Componentes reutilizables (UI)
├── features/             # Lógica de negocio por dominio
├── interfaces/           # Páginas principales (Home, Explore, etc.)
├── hooks/                # Hooks personalizados
├── i18n/                 # Internacionalización
├── layout/               # Layouts globales (ThreeColumn)
├── mockData/             # Datos simulados para desarrollo
├── repositories/         # Capa de datos y APIs
├── styles/               # Estilos globales y temas
└── utils/                # Utilidades comunes
```

### Principios Arquitectónicos
- **Modularidad**: Cada interfaz es independiente con su propia lógica.
- **Consistencia**: Estilos y comportamientos uniformes.
- **Escalabilidad**: Estructura preparada para crecimiento.
- **Testing**: Cobertura completa con Jest y RTL.

## 🧪 Testing

Ejecuta los tests con:
```bash
npm test
```

Para modo watch:
```bash
npm run test:watch
```

Para CI:
```bash
npm run test:ci
```

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Para contribuir:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Guías de Desarrollo
- Sigue las reglas en `AGENTS.md` para consistencia.
- Usa ESLint y Jest para calidad de código.
- Documenta nuevas funcionalidades.
- Mantén la cobertura de tests > 80%.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 🙏 Agradecimientos

- Inspirado en plataformas líderes de noticias y redes sociales.
- Comunidad de React y Next.js por herramientas excepcionales.
- Contribuidores y testers por su valioso feedback.

---

**¡Únete a la revolución de las noticias conectadas!** 🌍📱

Para preguntas o soporte, abre un issue en GitHub.