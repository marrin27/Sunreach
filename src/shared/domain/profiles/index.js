// Registro compartido de perfiles utilizado por la aplicación para poblar
// la vista dedicada y enriquecer los datos mínimos que llegan desde otras
// interfaces. Cada entrada describe la información pública del perfil y su
// actividad reciente en un formato compatible con el componente Post.
import { LIMITS } from "../../config/constants";
export const PROFILE_DATASET = {
  // Perfil completo de la cuenta autenticada. Alimenta el botón "Perfil" del
  // sidebar y la experiencia dedicada cuando la persona usuaria consulta su
  // propia ficha.
  "@tu_redaccion": {
    id: "tu_redaccion",
    displayName: "Redacción 24/7",
    handle: "@tu_redaccion",
    initials: "TU",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    isVerified: false,
    avatarColor: "#2563eb",
    coverImage:
      "https://images.unsplash.com/photo-1521737604893-ef8e8f0a6c1a?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Sala de redacción nocturna con monitores encendidos y periodistas coordinando la escaleta.",
    bio:
      "Redacción colaborativa enfocada en coordinar coberturas ciudadanas y verificación de última hora en el área metropolitana.",
    location: "Madrid · Centro",
    website: "noticias247.local/directos",
    email: "contacto@noticias247.local",
    joined: "Se unió en mayo de 2012",
    stats: {
      following: 402,
      followers: 78200,
      posts: 2154,
      highlights: 33,
    },
    reputation: 92,
    highlights: [
      "Coordinación de voluntariado para las elecciones municipales 2023",
      "Premio Laboratorio de Periodismo Ciudadano",
    ],
    tags: ["Guardias verificadas", "Alertas urbanas", "Coberturas ciudadanas"],
    mutualConnections: [
      {
        id: "agenciaglobal",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
      },
      {
        id: "bilbao-vigilante",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
      },
    ],
    recommendedProfiles: [
      {
        id: "bilbao-vigilante",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        description: "Red vecinal que monitoriza incidencias urbanas en tiempo real.",
      },
      {
        id: "sevilla-mueve",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        description: "Equipo que coordina alertas de transporte público en Andalucía.",
      },
      {
        id: "radio-costa",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        description: "Emisora costera que organiza cadenas solidarias y coberturas locales.",
      },
    ],
    timeline: [
      {
        id: "tu-001",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
       
        postedAt: "2024-10-18T06:40:00.000Z",
        text:
          "Anclamos la guía colaborativa para nuevas alertas. Incluye protocolos, formularios de verificación y calendario de guardias.",
        media:
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
        stats: { replies: 94, retweets: 210, likes: 1650, dislikes: 9, views: 90500 },
        comments: [],
      },
      {
        id: "tu-002",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "1 h",
        postedAt: "2024-10-18T09:10:00.000Z",
        text:
          "Agenda de la tarde: verificaciones climáticas con vecindarios costeros y cobertura de transporte alternativo.",
        stats: { replies: 58, retweets: 132, likes: 980, dislikes: 6, views: 48200 },
        comments: [],
      },
      {
        id: "tu-003",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "3 h",
        postedAt: "2024-10-18T07:20:00.000Z",
        text:
          "Enlace abierto al panel de incidencias. Añadimos capa colaborativa con responsables de cada barrio para agilizar respuesta.",
        stats: { replies: 41, retweets: 98, likes: 712, dislikes: 4, views: 35800 },
        comments: [],
      },
      {
        id: "tu-004",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-10-17T20:10:00.000Z",
        text:
          "Checklist actualizada de fuentes verificadas para la cobertura nocturna. Incluye enlaces directos al drive y responsables por turno.",
        stats: { replies: 33, retweets: 76, likes: 590, dislikes: 3, views: 27100 },
        comments: [],
      },
      {
        id: "tu-005",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-10-17T15:45:00.000Z",
        text:
          "Compartimos mapa interactivo de incidencias vecinales con capas por barrio y alertas meteorológicas sincronizadas.",
        media:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
        stats: { replies: 47, retweets: 120, likes: 880, dislikes: 5, views: 40200 },
        comments: [],
      },
      {
        id: "tu-006",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-10-17T09:30:00.000Z",
        text:
          "Abrimos guardia temprana con seguimiento a cortes eléctricos. Añadimos formulario rápido para que la comunidad reporte restablecimientos.",
        stats: { replies: 24, retweets: 64, likes: 530, dislikes: 2, views: 25500 },
        comments: [],
      },
      {
        id: "tu-007",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        postedAt: "2024-10-16T22:05:00.000Z",
        text:
          "Resumen de protocolos de evacuación vecinal revisados con protección civil. Incluye enlaces a kits de emergencia y radios comunitarias.",
        stats: { replies: 29, retweets: 81, likes: 610, dislikes: 3, views: 31100 },
        comments: [],
      },
    ],
  },
  "@agenciaglobal": {
    id: "agenciaglobal",
    displayName: "Agencia Global",
    handle: "@agenciaglobal",
    initials: "AG",
    avatarUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
    isVerified: true,
    avatarColor: "#2563eb", // Azul corporativo unificado
    coverImage:
      "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Redacción con pantallas encendidas mostrando gráficas y mapas en directo.",
    bio:
      "Periodismo colaborativo en tiempo real. Cobertura especial de cumbres, alertas urbanas y verificaciones en directo.",
    location: "Bruselas · Madrid",
    website: "agenciaglobal.media/directos",
    email: "contacto@agenciaglobal.media",
    joined: "Unida en marzo de 2014",
    stats: {
      following: 812,
      followers: 125400,
      posts: 3402,
      highlights: 56,
    },
    reputation: 108,
    highlights: [
      "Ganadora del premio Redacciones Conectadas 2023",
      "Enlace permanente con 28 corresponsales ciudadanos",
      "Alertas verificadas en menos de 8 minutos",
    ],
    tags: ["Coberturas globales", "Verificación", "Redes colaborativas"],
    mutualConnections: [
      {
        id: "laracampos",
        displayName: "Lara Campos",
        handle: "@laracampos",
        initials: "LC",
      },
      {
        id: "marcos-datos",
        displayName: "Marcos Datos",
        handle: "@datosmarcos",
        initials: "MD",
      },
      {
        id: "bruselas-analitica",
        displayName: "Analítica Bruselas",
        handle: "@an_brussels",
        initials: "AB",
      },
    ],
    recommendedProfiles: [
      {
        id: "bilbao-vigilante",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        description: "Red vecinal que monitoriza incidencias urbanas en tiempo real.",
      },
      {
        id: "sevilla-mueve",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        description: "Alertas de transporte colaborativas en Andalucía.",
      },
      {
        id: "radio-costa",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        description: "Emisora costera que organiza cadenas solidarias y coberturas locales.",
      },
    ],
    timeline: [
      {
        id: "ag-001",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
       
        tone: "Última hora",
        postedAt: "2024-10-18T07:40:00.000Z",
        text:
          "Hilo verificado | El Consejo Europeo aprueba el mecanismo de ajuste eléctrico. Añadimos una infografía interactiva con el impacto por región.",
        media:
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
        stats: { replies: 328, retweets: 712, likes: 2480, dislikes: 31, views: 210400 },
        comments: [
          {
            id: "ag-001-c1",
            displayName: "Lara Campos",
            handle: "@laracampos",
            initials: "LC",
            avatarUrl:
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T08:05:00.000Z",
            time: "35 m",
            text:
              "Ojo al impacto regional del mecanismo. Están revisando contratos marco con comercializadoras locales en menos de 48 h.",
            likes: 214,
            dislikes: 4,
            isVerified: true,
            replies: [
              {
                id: "ag-001-c1-r1",
                displayName: "DataHub Energy",
                handle: "@datahub_energy",
                initials: "DE",
                avatarUrl:
                  "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:12:00.000Z",
                text: "Tablero actualizado con las series horarias, añadimos comparativa con el trimestre anterior.",
                likes: 61,
                dislikes: 1,
              },
              {
                id: "ag-001-c1-r2",
                displayName: "María Grid",
                handle: "@maria_grid",
                initials: "MG",
                avatarUrl:
                  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:18:00.000Z",
                text: "Las comunidades energéticas piden sesión técnica esta tarde. Abrimos hilo colaborativo para preguntas.",
                likes: 43,
                dislikes: 0,
              },
              {
                id: "ag-001-c1-r3",
                displayName: "Radio Costa Comunitaria",
                handle: "@RadioCosta",
                initials: "RC",
                avatarUrl:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:24:00.000Z",
                text: "Estamos recopilando testimonios en directo. ¿Algún enlace fiable a los borradores técnicos?",
                likes: 29,
                dislikes: 1,
              },
              {
                id: "ag-001-c1-r4",
                displayName: "Movilidad Bilbao",
                handle: "@BilbaoMov",
                initials: "MB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:26:00.000Z",
                text: "Hemos visto picos de demanda en estaciones clave. Subiremos un gráfico de aforos a mediodía.",
                likes: 22,
                dislikes: 0,
              },
              {
                id: "ag-001-c1-r5",
                displayName: "Periodismo Sin Filtro",
                handle: "@psinfiltro",
                initials: "PF",
                avatarUrl:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:31:00.000Z",
                text: "Actualizamos la pieza con la letra pequeña de los contratos. Hay cláusulas espejo en tres regiones.",
                likes: 51,
                dislikes: 3,
              },
              {
                id: "ag-001-c1-r6",
                displayName: "Analítica Bruselas",
                handle: "@an_brussels",
                initials: "AB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:35:00.000Z",
                text: "Enviamos captura del anexo 4. Hay un glosario con métricas de resiliencia energética.",
                likes: 34,
                dislikes: 1,
              },
              {
                id: "ag-001-c1-r7",
                displayName: "Radar Deportivo",
                handle: "@radardeportivo",
                initials: "RD",
                avatarUrl:
                  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:38:00.000Z",
                text: "En el circuito vimos protocolos similares para cortes de energía. ¿Algún paralelismo que podamos mencionar?",
                likes: 17,
                dislikes: 2,
              },
              {
                id: "ag-001-c1-r8",
                displayName: "Lara Campos",
                handle: "@laracampos",
                initials: "LC",
                avatarUrl:
                  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:42:00.000Z",
                text: "Añadimos checklist de preguntas para la rueda de prensa. Incluye salvaguardas y plazos.",
                likes: 46,
                dislikes: 0,
              },
              {
                id: "ag-001-c1-r9",
                displayName: "DataHub Energy",
                handle: "@datahub_energy",
                initials: "DE",
                avatarUrl:
                  "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:45:00.000Z",
                text: "Nuevo cuadro interactivo con escenarios de consumo. Importante: las hipótesis de base están documentadas.",
                likes: 39,
                dislikes: 0,
              },
              {
                id: "ag-001-c1-r10",
                displayName: "María Grid",
                handle: "@maria_grid",
                initials: "MG",
                avatarUrl:
                  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:48:00.000Z",
                text: "Ojo con la sección de alertas tempranas: se priorizarán nodos críticos urbanos.",
                likes: 28,
                dislikes: 1,
              },
            ],
          },
          {
            id: "ag-001-c2",
            displayName: "Periodismo Sin Filtro",
            handle: "@psinfiltro",
            initials: "PF",
            avatarUrl:
              "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T08:02:00.000Z",
            time: "38 m",
            text:
              "Confirmado: la cláusula de emergencia contempla revisar los cupos de importación LNG cada 90 días.",
            likes: 87,
            dislikes: 3,
            replies: [
              {
                id: "ag-001-c2-r1",
                displayName: "Analítica Bruselas",
                handle: "@an_brussels",
                initials: "AB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:10:00.000Z",
                text: "Ese anexo detalla qué industrias tendrán acceso prioritario. Subimos extracto al drive comunitario.",
                likes: 38,
                dislikes: 2,
              },
              {
                id: "ag-001-c2-r2",
                displayName: "Radio Costa Comunitaria",
                handle: "@RadioCosta",
                initials: "RC",
                avatarUrl:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:14:00.000Z",
                text: "¿Algún calendario preliminar para las revisiones trimestrales? Estamos preparando cobertura regional.",
                likes: 19,
                dislikes: 1,
              },
              {
                id: "ag-001-c2-r3",
                displayName: "Movilidad Bilbao",
                handle: "@BilbaoMov",
                initials: "MB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:16:00.000Z",
                text: "Enviamos métricas de consumo para la red de transporte. Pueden servir como caso de estrés.",
                likes: 21,
                dislikes: 0,
              },
              {
                id: "ag-001-c2-r4",
                displayName: "Periodismo Sin Filtro",
                handle: "@psinfiltro",
                initials: "PF",
                avatarUrl:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:19:00.000Z",
                text: "Tenemos acceso al borrador legal. Si alguien necesita revisar la cláusula de emergencia, avisad.",
                likes: 33,
                dislikes: 2,
              },
              {
                id: "ag-001-c2-r5",
                displayName: "Analítica Bruselas",
                handle: "@an_brussels",
                initials: "AB",
                avatarUrl:
                  "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:22:00.000Z",
                text: "El anexo 6 habla de interoperabilidad con sistemas municipales. Subimos notas al drive.",
                likes: 27,
                dislikes: 1,
              },
              {
                id: "ag-001-c2-r6",
                displayName: "Radar Deportivo",
                handle: "@radardeportivo",
                initials: "RD",
                avatarUrl:
                  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:25:00.000Z",
                text: "En campeonatos usamos matrices de contingencia. ¿Podrían servir como modelo para la priorización?",
                likes: 14,
                dislikes: 1,
              },
              {
                id: "ag-001-c2-r7",
                displayName: "Lara Campos",
                handle: "@laracampos",
                initials: "LC",
                avatarUrl:
                  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:28:00.000Z",
                text: "Hay un cuadro de seguimiento ciudadano en marcha. Añadimos preguntas sobre impacto en tarifas.",
                likes: 25,
                dislikes: 0,
              },
              {
                id: "ag-001-c2-r8",
                displayName: "DataHub Energy",
                handle: "@datahub_energy",
                initials: "DE",
                avatarUrl:
                  "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:33:00.000Z",
                text: "Subimos un CSV con los escenarios de importación. Incluye supuestos y fuentes.",
                likes: 31,
                dislikes: 0,
              },
              {
                id: "ag-001-c2-r9",
                displayName: "María Grid",
                handle: "@maria_grid",
                initials: "MG",
                avatarUrl:
                  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:36:00.000Z",
                text: "Recordad que el plan piloto empieza en tres nodos críticos. Compartiremos métricas de arranque.",
                likes: 23,
                dislikes: 0,
              },
              {
                id: "ag-001-c2-r10",
                displayName: "Radio Costa Comunitaria",
                handle: "@RadioCosta",
                initials: "RC",
                avatarUrl:
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
                postedAt: "2024-10-18T08:40:00.000Z",
                text: "Dejamos un formulario para que oyentes envíen incidencias de suministro. Lo abrimos a las 10:00.",
                likes: 18,
                dislikes: 1,
              },
            ],
          },
        ],
      },
      {
        id: "ag-002",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "1 h",
        postedAt: "2024-10-18T09:20:00.000Z",
        text:
          "Nueva alerta de movilidad: la línea 6 de metro reduce frecuencia por mantenimiento. Compartimos alternativas y mapa actualizado.",
        stats: { replies: 91, retweets: 203, likes: 980, dislikes: 6, views: 54300 },
        comments: [
          {
            id: "ag-002-c1",
            displayName: "Movilidad Bilbao",
            handle: "@BilbaoMov",
            initials: "MB",
            avatarUrl:
              "https://images.unsplash.com/photo-1528892952291-009c663ce843?auto=format&fit=crop&w=200&q=80",
            postedAt: "2024-10-18T09:05:00.000Z",
            time: "15 m",
            text:
              "Añadimos mapa colaborativo con las paradas en servicio y los refuerzos de autobús lanzadera.",
            likes: 54,
            dislikes: 1,
            replies: [],
          },
        ],
      },
      {
        id: "ag-003",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "3 h",
        postedAt: "2024-10-18T07:00:00.000Z",
        media:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
        text:
          "En directo desde el centro de coordinación ciudadana. Voluntariado local activa red de apoyo logístico para barrios sin suministro eléctrico.",
        stats: { replies: 64, retweets: 150, likes: 1340, dislikes: 12, views: 86500 },
        comments: [],
      },
      {
        id: "ag-004",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        avatarUrl:
          "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
        time: "Ayer",
        postedAt: "2024-10-17T19:10:00.000Z",
        text:
          "Abrimos tablero colaborativo para recopilar preguntas ciudadanas sobre el plan energético. Únete al documento compartido y aporta tus dudas.",
        stats: { replies: 43, retweets: 120, likes: 890, dislikes: 4, views: 40210 },
        comments: [],
      },
    ],
  },
  "@radardeportivo": {
    id: "radardeportivo",
    displayName: "Radar Deportivo",
    handle: "@radardeportivo",
    initials: "RD",
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    isVerified: true,
    avatarColor: "#ea580c",
    coverImage:
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Vista aérea de un circuito urbano iluminado al atardecer.",
    bio:
      "Seguimiento minuto a minuto de automovilismo y competiciones híbridas. Telemetría traducida a historias que se entienden.",
    location: "Austin · Londres",
    website: "radardeportivo.live/telemetria",
    joined: "Se unió en julio de 2016",
    stats: {
      following: 423,
      followers: 98200,
      posts: 2860,
      highlights: 41,
    },
    reputation: 78,
    highlights: [
      "Cobertura premiada del Gran Premio de Singapur 2023",
      "Podcast semanal de ingeniería aplicada al deporte",
    ],
    mutualConnections: [
      {
        id: "helenapitlane",
        displayName: "Helena PitLane",
        handle: "@helenapitlane",
        initials: "HP",
      },
      {
        id: "tobias-analytics",
        displayName: "Tobias Analytics",
        handle: "@tobiracing",
        initials: "TA",
      },
    ],
    recommendedProfiles: [
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        description: "Cobertura transversal con foco en coordinación ciudadana.",
      },
      {
        id: "sevilla-mueve",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        description: "Alertas de transporte colaborativas en Andalucía.",
      },
      {
        id: "radio-costa",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        description: "Narrativas locales con seguimiento de eventos deportivos costeros.",
      },
    ],
    timeline: [
      {
        id: "rd-001",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
       
        postedAt: "2024-10-17T22:15:00.000Z",
        text:
          "Mapa interactivo | Así ajustó McLaren la carga aerodinámica en la curva 11. Comparamos telemetría de Singapur vs Austin.",
        stats: { replies: 117, retweets: 304, likes: 1897, dislikes: 18, views: 154200 },
        comments: [],
      },
      {
        id: "rd-002",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        time: "2 h",
        postedAt: "2024-10-18T08:10:00.000Z",
        text:
          "McLaren mantiene la especificación aerodinámica de Singapur. Norris prioriza estabilidad en curvas medias. Subimos gráfico interactivo.",
        stats: { replies: 96, retweets: 205, likes: 1430, dislikes: 16, views: 98800 },
        comments: [],
      },
      {
        id: "rd-003",
        displayName: "Radar Deportivo",
        handle: "@radardeportivo",
        initials: "RD",
        avatarUrl:
          "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
        time: "5 h",
        postedAt: "2024-10-18T05:20:00.000Z",
        media:
          "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80",
        text:
          "El box prueba nuevo piso con sensores de presión. Mostramos lectura comparada del eje trasero con datos del FP1.",
        stats: { replies: 58, retweets: 129, likes: 960, dislikes: 9, views: 68700 },
        comments: [],
      },
    ],
  },
  // Fuentes destacadas que aparecen en el aside de Inicio. Cada ficha replica
  // el nivel de detalle del perfil principal para comprobar la interfaz.
  "@bilbaovigilante": {
    id: "bilbao-vigilante",
    displayName: "Alerta Ciudadana Bilbao",
    handle: "@BilbaoVigilante",
    initials: "AB",
    avatarUrl:
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
    isVerified: false,
    avatarColor: "#2563eb", // Azul corporativo unificado
    coverImage:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Vista panorámica de Bilbao con cielo nublado y alertas en panel comunitario.",
    bio:
      "Red vecinal que coordina reportes de seguridad, clima y movilidad para barrios del Gran Bilbao.",
    location: "Bilbao · Deusto",
    website: "alertabilbao.org",
    joined: "Se unió en febrero de 2018",
    stats: {
      following: 188,
      followers: 21400,
      posts: 1234,
      highlights: 12,
    },
    reputation: 64,
    highlights: [
      "Sistema comunitario de alertas cruzadas con Metro Bilbao",
      "Canal de emergencias vecinales con respuesta media de 6 minutos",
    ],
    tags: ["Movilidad urbana", "Alertas climáticas", "Redes de apoyo"],
    mutualConnections: [
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
      },
      {
        id: "radio-costa",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
      },
    ],
    recommendedProfiles: [
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        description: "Equipo coordinador de coberturas ciudadanas a nivel estatal.",
      },
      {
        id: "sevilla-mueve",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        description: "Alertas de transporte colaborativas en Andalucía.",
      },
    ],
    timeline: [
      {
        id: "ab-001",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        avatarUrl:
          "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
       
        postedAt: "2024-10-17T21:30:00.000Z",
        text:
          "Actualizamos el mapa de incidencias con cortes previstos por el temporal. Envía fotos geolocalizadas desde la app comunitaria.",
        stats: { replies: 36, retweets: 84, likes: 402, dislikes: 1, views: 18400 },
        comments: [],
      },
      {
        id: "ab-002",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
        avatarUrl:
          "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=200&q=80",
        time: "35 m",
        postedAt: "2024-10-18T09:45:00.000Z",
        text:
          "Voluntariado confirma retirada de ramas en Avenida Universidades. Mantén precaución por charcos profundos.",
        stats: { replies: 12, retweets: 29, likes: 210, dislikes: 0, views: 5200 },
        comments: [],
      },
    ],
  },
  "@sevillamueve": {
    id: "sevilla-mueve",
    displayName: "Movilidad Sevilla",
    handle: "@SevillaMueve",
    initials: "MS",
    avatarUrl:
      "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
    isVerified: false,
    avatarColor: "#f97316",
    coverImage:
      "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Tranvía de Sevilla al atardecer pasando por una avenida arbolada.",
    bio:
      "Equipo ciudadano que cruza datos de transporte, bici y peatón para anticipar incidencias y rutas inclusivas.",
    location: "Sevilla · Nervión",
    website: "sevillamueve.coop",
    joined: "Se unió en septiembre de 2019",
    stats: {
      following: 164,
      followers: 15600,
      posts: 842,
      highlights: 18,
    },
    reputation: 83,
    highlights: [
      "Mapa accesible premiado por la Junta de Andalucía",
      "Red de informantes ciudadanos en 11 distritos",
    ],
    tags: ["Movilidad urbana", "Datos abiertos", "Accesibilidad"],
    mutualConnections: [
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
      },
      {
        id: "bilbao-vigilante",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
      },
    ],
    recommendedProfiles: [
      {
        id: "radio-costa",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        description: "Emisora vecinal con cobertura especial de emergencias costeras.",
      },
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
        description: "Redacción que coordina la red nacional de alertas.",
      },
    ],
    timeline: [
      {
        id: "ms-001",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
       
        postedAt: "2024-10-16T18:25:00.000Z",
        text:
          "Guía colaborativa con rutas seguras en bici durante las obras del tranvía. Incluye accesibilidad y fuentes de agua.",
        stats: { replies: 21, retweets: 48, likes: 312, dislikes: 1, views: 9800 },
        comments: [],
      },
      {
        id: "ms-002",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        avatarUrl:
          "https://images.unsplash.com/photo-1536148935331-408321065b18?auto=format&fit=crop&w=200&q=80",
        time: "1 h",
        postedAt: "2024-10-18T09:20:00.000Z",
        text:
          "Refuerzo de Tussam en líneas C1 y C2 por partido en el estadio. Sumamos voluntariado para señalizar paradas temporales.",
        stats: { replies: 9, retweets: 23, likes: 198, dislikes: 0, views: 4100 },
        comments: [],
      },
    ],
  },
  "@radiocosta": {
    id: "radio-costa",
    displayName: "Radio Costa Comunitaria",
    handle: "@RadioCosta",
    initials: "RC",
    avatarUrl:
      "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
    isVerified: false,
    avatarColor: "#10b981",
    coverImage:
      "https://images.unsplash.com/photo-1526481280695-3c46973b56c6?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Estudio de radio comunitaria con micrófonos encendidos frente a una ventana con vistas al mar.",
    bio:
      "Emisora cooperativa que enlaza a vecindarios costeros con alertas climáticas, culturales y solidarias.",
    location: "A Coruña · Orzán",
    website: "radiocosta.cc",
    joined: "Se unió en noviembre de 2015",
    stats: {
      following: 238,
      followers: 36500,
      posts: 1680,
      highlights: 27,
    },
    reputation: 88,
    highlights: [
      "Cadena solidaria frente al temporal Hortensia",
      "Mapa interactivo de refugios climáticos comunitarios",
    ],
    tags: ["Alertas marítimas", "Redes de apoyo", "Voluntariado costero"],
    mutualConnections: [
      {
        id: "tu_redaccion",
        displayName: "Redacción 24/7",
        handle: "@tu_redaccion",
        initials: "TU",
      },
      {
        id: "bilbao-vigilante",
        displayName: "Alerta Ciudadana Bilbao",
        handle: "@BilbaoVigilante",
        initials: "AB",
      },
    ],
    recommendedProfiles: [
      {
        id: "agenciaglobal",
        displayName: "Agencia Global",
        handle: "@agenciaglobal",
        initials: "AG",
        description: "Cobertura internacional con verificaciones colaborativas.",
      },
      {
        id: "sevilla-mueve",
        displayName: "Movilidad Sevilla",
        handle: "@SevillaMueve",
        initials: "MS",
        description: "Alertas urbanas con foco en accesibilidad e inclusión.",
      },
    ],
    timeline: [
      {
        id: "rc-001",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
       
        postedAt: "2024-10-12T16:00:00.000Z",
        text:
          "Podcast especial sobre resiliencia costera. Invitamos a científicas y vecindarios para mapear refugios climáticos.",
        stats: { replies: 42, retweets: 96, likes: 540, dislikes: 2, views: 22800 },
        comments: [],
      },
      {
        id: "rc-002",
        displayName: "Radio Costa Comunitaria",
        handle: "@RadioCosta",
        initials: "RC",
        avatarUrl:
          "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=200&q=80",
        time: "50 m",
        postedAt: "2024-10-18T09:30:00.000Z",
        text:
          "Abrimos micro abierto para coordinar transporte solidario hacia el festival comunitario. Envía tu disponibilidad.",
        stats: { replies: 18, retweets: 41, likes: 286, dislikes: 1, views: 6200 },
        comments: [],
      },
    ],
  },
  "@investigacionciudadana": {
    id: "investigacion-ciudadana",
    displayName: "Investigación Ciudadana",
    handle: "@investigacionciudadana",
    initials: "IC",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#0ea5e9",
    coverImage:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Mesa de investigación con documentos abiertos y ordenador portátil.",
    bio:
      "Equipo de reportajes colaborativos que cruza datos públicos y testimonios vecinales.",
    location: "Madrid · Centro",
    website: "investigacionciudadana.org",
    joined: "Se unió en febrero de 2016",
    stats: {
      following: 312,
      followers: 58400,
      posts: 1420,
      highlights: 22,
    },
    highlights: [
      "Especial vivienda turística 2024",
      "Base de datos abierta de alquileres municipales",
    ],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
  "@culturaurbana": {
    id: "cultura-urbana",
    displayName: "Cultura Urbana",
    handle: "@culturaurbana",
    initials: "CU",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#f97316",
    coverImage:
      "https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Escenario urbano con luces de concierto al atardecer.",
    bio:
      "Agenda cultural con foco en festivales, música independiente y activaciones de barrio.",
    location: "Barcelona · Poblenou",
    website: "culturaurbana.media",
    joined: "Se unió en julio de 2017",
    stats: {
      following: 198,
      followers: 42100,
      posts: 980,
      highlights: 19,
    },
    highlights: ["Festival Sonidos del Barrio", "Guía de espacios comunitarios"],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
  "@clima_directo": {
    id: "clima-directo",
    displayName: "Clima en Directo",
    handle: "@clima_directo",
    initials: "CD",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#38bdf8",
    coverImage:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Nubes de tormenta sobre una línea de costa.",
    bio:
      "Seguimiento meteorológico en tiempo real con alertas coordinadas por regiones.",
    location: "Galicia · A Coruña",
    website: "climaendirecto.es",
    joined: "Se unió en marzo de 2015",
    stats: {
      following: 154,
      followers: 67200,
      posts: 2040,
      highlights: 31,
    },
    highlights: ["Panel de alertas costeras", "Mapas de precipitaciones"],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
  "@tecnofiles": {
    id: "tecnofiles",
    displayName: "TecnoFiles",
    handle: "@tecnofiles",
    initials: "TF",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#6366f1",
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Placa base con componentes electrónicos y luces azules.",
    bio:
      "Cobertura de tecnología aplicada a medios, IA responsable y seguridad digital.",
    location: "Valencia · Benimaclet",
    website: "tecnofiles.news",
    joined: "Se unió en agosto de 2018",
    stats: {
      following: 287,
      followers: 45800,
      posts: 1290,
      highlights: 17,
    },
    highlights: ["Etiquetado IA en redes", "Guías de ciberseguridad pública"],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
  "@datahub_energy": {
    id: "datahub-energy",
    displayName: "DataHub Energy",
    handle: "@datahub_energy",
    initials: "DE",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#22c55e",
    coverImage:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Gráficas energéticas proyectadas en una pared.",
    bio:
      "Analítica energética y visualizaciones para seguimiento de precios y consumo.",
    location: "Bilbao · Abando",
    website: "datahub.energy",
    joined: "Se unió en enero de 2019",
    stats: {
      following: 96,
      followers: 18800,
      posts: 640,
      highlights: 11,
    },
    highlights: ["Dashboard de consumo europeo"],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
  "@frentevecinal": {
    id: "frente-vecinal",
    displayName: "Frente Vecinal",
    handle: "@frentevecinal",
    initials: "FV",
    avatarUrl: null,
    isVerified: false,
    avatarColor: "#facc15",
    coverImage:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    coverAlt: "Asamblea vecinal en un centro comunitario.",
    bio:
      "Colectivo vecinal que coordina alertas barriales y seguimiento de servicios públicos.",
    location: "Sevilla · Triana",
    website: "frentevecinal.org",
    joined: "Se unió en septiembre de 2014",
    stats: {
      following: 204,
      followers: 35200,
      posts: 1120,
      highlights: 15,
    },
    highlights: ["Asambleas abiertas semanales"],
    mutualConnections: [],
    recommendedProfiles: [],
    timeline: [],
  },
};

// Perfil que utiliza la navegación lateral cuando la persona usuaria pulsa el
// botón "Perfil" sin haber seleccionado antes una cuenta concreta.
export const CURRENT_PROFILE_HANDLE = "@tu_redaccion";

// Normaliza un identificador de perfil para que coincida con las claves del
// registro anterior. Se aceptan manejos con o sin @ e incluso nombres sueltos.
export function normalizeProfileHandle(handle, fallbackId) {
  const base = typeof handle === "string" && handle.trim()
    ? handle.trim()
    : typeof fallbackId === "string" && fallbackId.trim()
    ? fallbackId.trim()
    : "";

  if (!base) {
    return null;
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  const truncated = normalized.slice(0, Math.max(0, LIMITS.profileHandleMaxLength - 1));
  return `@${truncated}`;
}

export function hydrateProfileEntry(entry = {}) {
  const resolvedProfile = getProfileByHandle(entry?.handle, entry ?? {});
  if (!resolvedProfile) {
    return {
      displayName: entry?.displayName ?? "",
      handle: entry?.handle ?? "",
      initials: entry?.initials ?? "",
      avatarUrl: entry?.avatarUrl ?? null,
    };
  }

  return {
    displayName: resolvedProfile.displayName,
    handle: resolvedProfile.handle,
    initials: resolvedProfile.initials,
    avatarUrl: resolvedProfile.avatarUrl ?? entry?.avatarUrl ?? null,
  };
}

// Verifica si un handle existe de forma estricta en el dataset real,
// sin construir perfiles sintéticos de fallback.
export function hasProfileHandle(handle) {
  const normalizedHandle = normalizeProfileHandle(handle);
  if (!normalizedHandle) {
    return false;
  }

  return Object.prototype.hasOwnProperty.call(PROFILE_DATASET, normalizedHandle);
}

// Obtiene la ficha completa del perfil solicitada. Si no existe, compone una
// versión mínima con los datos de respaldo entregados por la vista origen para
// evitar pantallas vacías.
export function getProfileByHandle(handle, fallbackProfile = {}) {
  fallbackProfile =
    fallbackProfile && typeof fallbackProfile === "object" ? fallbackProfile : {};

  const normalizedHandle = normalizeProfileHandle(handle, fallbackProfile.handle);
  if (!normalizedHandle) {
    return null;
  }

  const registryEntry = PROFILE_DATASET[normalizedHandle];
  if (registryEntry) {
    if (!registryEntry.avatarUrl && fallbackProfile.avatarUrl) {
      return { ...registryEntry, avatarUrl: fallbackProfile.avatarUrl };
    }
    return registryEntry;
  }

  const displayName =
    fallbackProfile.displayName ||
    normalizedHandle.slice(1).replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const initials =
    fallbackProfile.initials ||
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  return {
    id: normalizedHandle.slice(1),
    displayName,
    handle: normalizedHandle,
    initials,
    avatarUrl: fallbackProfile.avatarUrl || null,
    avatarColor: fallbackProfile.avatarColor || "#2563eb",
    coverImage:
      fallbackProfile.coverImage ||
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
    coverAlt: fallbackProfile.coverAlt || "Fotografía abstracta utilizada como cabecera del perfil.",
    bio:
      fallbackProfile.bio ||
      "Perfil en construcción. Añadiremos más información cuando esta cuenta publique su primera actualización.",
    location: fallbackProfile.location || "Ubicación no especificada",
    website: fallbackProfile.website || null,
    joined: fallbackProfile.joined || "Sin fecha de incorporación visible",
    stats: {
      following: fallbackProfile.stats?.following ?? 0,
      followers: fallbackProfile.stats?.followers ?? 0,
      posts: fallbackProfile.stats?.posts ?? 0,
      highlights: fallbackProfile.stats?.highlights ?? 0,
    },
    reputation: fallbackProfile.reputation ?? 0,
    highlights: fallbackProfile.highlights || [],
    mutualConnections: fallbackProfile.mutualConnections || [],
    recommendedProfiles: fallbackProfile.recommendedProfiles || [],
    timeline: fallbackProfile.timeline || [],
  "@agenciaglobal": { id: "agenciaglobal", displayName: "Agencia Global", handle: "@agenciaglobal", initials: "AG", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@radardeportivo": { id: "radardeportivo", displayName: "Radar Deportivo", handle: "@radardeportivo", initials: "RD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@investigacionciudadana": { id: "investigacionciudadana", displayName: "Investigación Ciudadana", handle: "@investigacionciudadana", initials: "IC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@clima_directo": { id: "clima_directo", displayName: "Clima en Directo", handle: "@clima_directo", initials: "CE", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@tecnofiles": { id: "tecnofiles", displayName: "TecnoFiles", handle: "@tecnofiles", initials: "T", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@culturaurbana": { id: "culturaurbana", displayName: "Cultura Urbana", handle: "@culturaurbana", initials: "CU", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@laracampos": { id: "laracampos", displayName: "Lara Campos", handle: "@laracampos", initials: "LC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@datahub_energy": { id: "datahub_energy", displayName: "DataHub Energy", handle: "@datahub_energy", initials: "DE", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@maria_grid": { id: "maria_grid", displayName: "María Grid", handle: "@maria_grid", initials: "MG", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@ec_publica": { id: "ec_publica", displayName: "Economía Pública", handle: "@ec_publica", initials: "EP", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@gabrielstream": { id: "gabrielstream", displayName: "Gabriel S.", handle: "@gabrielstream", initials: "GS", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@an_brussels": { id: "an_brussels", displayName: "Analítica Bruselas", handle: "@an_brussels", initials: "AB", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@foro_ener": { id: "foro_ener", displayName: "Foro Energético", handle: "@foro_ener", initials: "FE", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@psinfiltro": { id: "psinfiltro", displayName: "Periodismo Sin Filtro", handle: "@psinfiltro", initials: "PS", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@almacena_datos": { id: "almacena_datos", displayName: "Almacena Datos", handle: "@almacena_datos", initials: "AD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@helenapitlane": { id: "helenapitlane", displayName: "Helena PitLane", handle: "@helenapitlane", initials: "HP", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@tobiracing": { id: "tobiracing", displayName: "Tobias Analytics", handle: "@tobiracing", initials: "TA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@boxeslatam": { id: "boxeslatam", displayName: "Boxes Latam", handle: "@boxeslatam", initials: "BL", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@pitwall_ing": { id: "pitwall_ing", displayName: "Ingeniera PitWall", handle: "@pitwall_ing", initials: "IP", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@mlaposta": { id: "mlaposta", displayName: "Marcos L.", handle: "@mlaposta", initials: "ML", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@racingdata": { id: "racingdata", displayName: "Racing Data", handle: "@racingdata", initials: "RD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@mapasurbanos": { id: "mapasurbanos", displayName: "Mapas Urbanos", handle: "@mapasurbanos", initials: "MU", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@geolab_io": { id: "geolab_io", displayName: "GeoLab", handle: "@geolab_io", initials: "G", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@irene_housing": { id: "irene_housing", displayName: "Irene Housing", handle: "@irene_housing", initials: "IH", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@frentevecinal": { id: "frentevecinal", displayName: "Frente Vecinal", handle: "@frentevecinal", initials: "FV", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@obsalquiler": { id: "obsalquiler", displayName: "Observatorio Alquiler", handle: "@obsalquiler", initials: "OA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@nurireporter": { id: "nuriReporter", displayName: "Nuria Reporter", handle: "@nuriReporter", initials: "NR", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@datos_turismo": { id: "datos_turismo", displayName: "Datos Turismo", handle: "@datos_turismo", initials: "DT", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@meteoourense": { id: "meteoourense", displayName: "Meteo Ourense", handle: "@meteoourense", initials: "MO", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@alertas_gal": { id: "alertas_gal", displayName: "Alertas Galicia", handle: "@alertas_gal", initials: "AG", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@camilatrafic": { id: "camilatrafic", displayName: "Camila Tráfico", handle: "@camilatrafic", initials: "CT", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@dgt_noroeste": { id: "dgt_noroeste", displayName: "DGT Noroeste", handle: "@dgt_noroeste", initials: "DN", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@edumeteo": { id: "edumeteo", displayName: "Edu Meteo", handle: "@edumeteo", initials: "EM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@radarcastilla": { id: "radarcastilla", displayName: "Radar Castilla", handle: "@radarcastilla", initials: "RC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@meteolugo": { id: "meteolugo", displayName: "Meteo Lugo", handle: "@meteolugo", initials: "ML", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@noeliacodes": { id: "noeliacodes", displayName: "Noelia Codes", handle: "@noeliacodes", initials: "NC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@legaltechnow": { id: "legaltechnow", displayName: "LegalTech Now", handle: "@legaltechnow", initials: "LN", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@streaming_ins": { id: "streaming_ins", displayName: "Streaming Insider", handle: "@streaming_ins", initials: "SI", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@martech_club": { id: "martech_club", displayName: "MarTech Club", handle: "@martech_club", initials: "MC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@javier_mod": { id: "javier_mod", displayName: "Javi Moderador", handle: "@javier_mod", initials: "JM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@iapolicies": { id: "iapolicies", displayName: "IA Policies", handle: "@iapolicies", initials: "IP", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@agenda_indie": { id: "agenda_indie", displayName: "Agenda Indie", handle: "@agenda_indie", initials: "AI", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@ticketradar": { id: "ticketradar", displayName: "Ticket Radar", handle: "@ticketradar", initials: "TR", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@lupeenvivo": { id: "lupeenvivo", displayName: "Lupe en Vivo", handle: "@lupeenvivo", initials: "LE", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@culturajoven": { id: "culturajoven", displayName: "Cultura Joven", handle: "@culturajoven", initials: "CJ", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@mapafestival": { id: "mapafestival", displayName: "Mapa Festival", handle: "@mapafestival", initials: "MF", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@santiagocrew": { id: "santiagocrew", displayName: "Santiago Crew", handle: "@santiagocrew", initials: "SC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@archivosonidos": { id: "archivosonidos", displayName: "Archivo Sonidos", handle: "@archivosonidos", initials: "AS", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@metropolitana24h": { id: "Metropolitana24h", displayName: "Redacción Metropolitana", handle: "@Metropolitana24h", initials: "RM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@lufarias": { id: "LuFarias", displayName: "Lucía Farías", handle: "@LuFarias", initials: "LF", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@operativocentro": { id: "OperativoCentro", displayName: "Operativo Centro", handle: "@OperativoCentro", initials: "OC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@julimonte": { id: "JuliMonte", displayName: "Julia Monte", handle: "@JuliMonte", initials: "JM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@alertaciudad": { id: "Alertaciudad", displayName: "Alerta Ciudadana", handle: "@Alertaciudad", initials: "AC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@observabarrio": { id: "ObservaBarrio", displayName: "Observatorio Vecinal", handle: "@ObservaBarrio", initials: "OV", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@guardianorte": { id: "GuardiaNorte", displayName: "Guardia Norte", handle: "@GuardiaNorte", initials: "GN", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@movilidadhoy": { id: "MovilidadHoy", displayName: "Movilidad Hoy", handle: "@MovilidadHoy", initials: "MH", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@barriosconecta": { id: "BarriosConecta", displayName: "Colectivo Barrios Conectados", handle: "@BarriosConecta", initials: "CB", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@eliduart": { id: "eliduart", displayName: "Elián Duarte", handle: "@eliduart", initials: "ED", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@camilaantunez": { id: "CamilaAntunez", displayName: "Camila Antúnez", handle: "@CamilaAntunez", initials: "CA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@salasituacion": { id: "SalaSituacion", displayName: "Sala de Situación", handle: "@SalaSituacion", initials: "SD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@monitorciudad": { id: "MonitorCiudad", displayName: "Monitor Ciudad", handle: "@MonitorCiudad", initials: "MC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@saludmetro": { id: "SaludMetro", displayName: "Salud Metropolitana", handle: "@SaludMetro", initials: "SM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@metrosev": { id: "MetroSev", displayName: "Metrosev", handle: "@MetroSev", initials: "M", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@urbanabcn": { id: "urbanaBCN", displayName: "Urbanabcn", handle: "@urbanaBCN", initials: "U", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@ob_digital": { id: "ob_digital", displayName: "Ob Digital", handle: "@ob_digital", initials: "OD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@salud_24h": { id: "Salud_24h", displayName: "Salud 24H", handle: "@Salud_24h", initials: "S2", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@civico_alameda": { id: "civico_alameda", displayName: "Civico Alameda", handle: "@civico_alameda", initials: "CA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@radar_vecinal": { id: "radar_vecinal", displayName: "Radar Vecinal", handle: "@radar_vecinal", initials: "RV", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@sevillamueve": { id: "SevillaMueve", displayName: "Sevillamueve", handle: "@SevillaMueve", initials: "S", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@emergencias112": { id: "Emergencias112", displayName: "Emergencias112", handle: "@Emergencias112", initials: "E", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@agenda_personal": { id: "agenda_personal", displayName: "Agenda Personal", handle: "@agenda_personal", initials: "AP", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@teatro_encuentro": { id: "teatro_encuentro", displayName: "Teatro Encuentro", handle: "@teatro_encuentro", initials: "TE", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@ritah_foto": { id: "ritah_foto", displayName: "Ritah Foto", handle: "@ritah_foto", initials: "RF", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@lucia_duque": { id: "lucia_duque", displayName: "Lucia Duque", handle: "@lucia_duque", initials: "LD", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@agendacultural": { id: "AgendaCultural", displayName: "Agendacultural", handle: "@AgendaCultural", initials: "A", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@dgta_andalucia": { id: "DGTA_Andalucia", displayName: "Dgta Andalucia", handle: "@DGTA_Andalucia", initials: "DA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@territorio_analitico": { id: "territorio_analitico", displayName: "Territorio Analitico", handle: "@territorio_analitico", initials: "TA", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@lamiravecinal": { id: "lamiravecinal", displayName: "Lamiravecinal", handle: "@lamiravecinal", initials: "L", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@red_maca": { id: "red_maca", displayName: "Red Maca", handle: "@red_maca", initials: "RM", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@datapublica": { id: "datapublica", displayName: "Datapublica", handle: "@datapublica", initials: "D", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@marcosvidal": { id: "marcosvidal", displayName: "Marcosvidal", handle: "@marcosvidal", initials: "M", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@radiocosta": { id: "RadioCosta", displayName: "Radiocosta", handle: "@RadioCosta", initials: "R", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@festival_cercano": { id: "festival_cercano", displayName: "Festival Cercano", handle: "@festival_cercano", initials: "FC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@revistaagora": { id: "RevistaAgora", displayName: "Revistaagora", handle: "@RevistaAgora", initials: "R", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@taxialminuto": { id: "taxialminuto", displayName: "Taxialminuto", handle: "@taxialminuto", initials: "T", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@bomberossevilla": { id: "BomberosSevilla", displayName: "Bomberossevilla", handle: "@BomberosSevilla", initials: "B", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@senal_urbana": { id: "senal_urbana", displayName: "Senal Urbana", handle: "@senal_urbana", initials: "SU", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@pcsevilla": { id: "PCSevilla", displayName: "Pcsevilla", handle: "@PCSevilla", initials: "P", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@agenda_comunitaria": { id: "agenda_comunitaria", displayName: "Agenda Comunitaria", handle: "@agenda_comunitaria", initials: "AC", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@diariofrontera": { id: "DiarioFrontera", displayName: "Diariofrontera", handle: "@DiarioFrontera", initials: "D", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@energia_vecinal": { id: "energia_vecinal", displayName: "Energia Vecinal", handle: "@energia_vecinal", initials: "EV", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@sevilla_bici": { id: "sevilla_bici", displayName: "Sevilla Bici", handle: "@sevilla_bici", initials: "SB", avatarUrl: null, bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@boxdata": { id: "boxdata", displayName: "BoxData", handle: "@boxdata", initials: "BD", avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@ctiming": { id: "ctiming", displayName: "Claudia Timing", handle: "@ctiming", initials: "CT", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@fangarage": { id: "fangarage", displayName: "FanGarage", handle: "@fangarage", initials: "FG", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@lauraovercut": { id: "lauraovercut", displayName: "Laura Overcut", handle: "@lauraovercut", initials: "LO", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@nodoverifica": { id: "nodoverifica", displayName: "Nodo Verifica", handle: "@nodoverifica", initials: "NV", avatarUrl: "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@albanovoa": { id: "albanovoa", displayName: "Alba Novoa", handle: "@AlbaNovoa", initials: "AN", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@rescarzatv": { id: "rescarzatv", displayName: "Raúl Escarza", handle: "@RescarzaTV", initials: "RE", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@inesoviedo_": { id: "inesoviedo_", displayName: "Inés Oviedo", handle: "@InesOviedo_", initials: "IO", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@tllarena": { id: "tllarena", displayName: "Tomás Llarena", handle: "@tllarena", initials: "TL", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@laurasantiso": { id: "laurasantiso", displayName: "Laura Santiso", handle: "@LauraSantiso", initials: "LS", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@mariacuenta": { id: "mariacuenta", displayName: "María Cuenta", handle: "@MariaCuenta", initials: "MC", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@reporterokm0": { id: "reporterokm0", displayName: "Reportero KM0", handle: "@ReporteroKM0", initials: "RK", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@notasdeteatro": { id: "notasdeteatro", displayName: "Notas de Teatro", handle: "@NotasDeTeatro", initials: "NT", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@huertoenazotea": { id: "huertoenazotea", displayName: "Huerto en Azotea", handle: "@HuertoEnAzotea", initials: "HA", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@climaurbano": { id: "climaurbano", displayName: "Laboratorio Clima Urbano", handle: "@climaurbano", initials: "LC", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@datosmovilidad": { id: "datosmovilidad", displayName: "Datos de Movilidad", handle: "@datosmovilidad", initials: "DM", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
  "@rescatecostero": { id: "rescatecostero", displayName: "Rescate Costero", handle: "@rescatecostero", initials: "RC", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", bio: "", stats: {following:0, followers:0, posts:0, highlights:0}, timeline: [] },
};
}
// --- Normalización de datos -------------------------------------------------
// Muchos perfiles del dataset usan `stats` para almacenar contadores (posts,
// followers, etc.). Queremos que `stats.forumMemberships` exista siempre para
// poder pintarlo en el "stat row" sin depender del dataset de foros.
//
// Importante: hoy este valor es *dummy* (no viene del backend). Aun así, lo
// hacemos determinista para que no cambie entre recargas.

const hashToRange = (input, maxExclusive) => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

Object.values(PROFILE_DATASET).forEach((profile) => {
  if (!profile.stats) {
    profile.stats = { following: 0, followers: 0, posts: 0, highlights: 0 };
  }

  if (typeof profile.stats.forumMemberships !== "number") {
    // Dummy estable: 0..6 (7 valores) en función del handle.
    profile.stats.forumMemberships = hashToRange(profile.handle ?? "", 7);
  }
});
