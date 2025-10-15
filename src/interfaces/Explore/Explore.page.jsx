import { useMemo, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import styles from "./Explore.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import libraryReadingImg from "./media/library-reading.svg";
import floodResponseImg from "./media/flood-response.svg";
import textileCoopImg from "./media/textile-coop.svg";
import futsalBroadcastImg from "./media/futsal-broadcast.svg";
import theatreFactoryImg from "./media/theatre-factory.svg";
import supportNetworkImg from "./media/support-network.svg";

const exploreVoiceProfiles = {
  "marina-sola": {
    name: "Marina Solà",
    role: "Reportera en Diario Horizonte",
    accent: "linear-gradient(135deg, #2563eb, #38bdf8)",
  },
  "diego-marin": {
    name: "Diego Marín",
    role: "Vecino corresponsal en Radio Barrio",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  "laura-ribas": {
    name: "Laura Ribas",
    role: "Bibliotecaria comunitaria",
    accent: "linear-gradient(135deg, #9333ea, #6366f1)",
  },
  "andres-gil": {
    name: "Andrés Gil",
    role: "Analista de movilidad urbana",
    accent: "linear-gradient(135deg, #0ea5e9, #22d3ee)",
  },
  "rita-hernandez": {
    name: "Rita Hernández",
    role: "Fotoperiodista en Revista Urbana",
    accent: "linear-gradient(135deg, #ec4899, #f472b6)",
  },
  "santi-nomada": {
    name: "Santi Nómada",
    role: "Cronista móvil ciudadano",
    accent: "linear-gradient(135deg, #facc15, #f97316)",
  },
  "gabriela-costa": {
    name: "Gabriela Costa",
    role: "Periodista en Agencia Territorio",
    accent: "linear-gradient(135deg, #22c55e, #4ade80)",
  },
  "marco-villalba": {
    name: "Marco Villalba",
    role: "Productor en Canal Comunitario 5",
    accent: "linear-gradient(135deg, #f59e0b, #facc15)",
  },
  "ines-fiscal": {
    name: "Inés Fiscal",
    role: "Editora en Periodismo Federal",
    accent: "linear-gradient(135deg, #a855f7, #38bdf8)",
  },
  "joel-patino": {
    name: "Joel Patiño",
    role: "Divulgador en Nodo Científico",
    accent: "linear-gradient(135deg, #14b8a6, #34d399)",
  },
  "ximena-cobos": {
    name: "Ximena Cobos",
    role: "Reportera en Mundo Global",
    accent: "linear-gradient(135deg, #f43f5e, #fb7185)",
  },
  "ricardo-sierra": {
    name: "Ricardo Sierra",
    role: "Periodista en PressLatino",
    accent: "linear-gradient(135deg, #2563eb, #6366f1)",
  },
  "paula-garrido": {
    name: "Paula Garrido",
    role: "Gestora de Red Solidaria",
    accent: "linear-gradient(135deg, #6366f1, #a855f7)",
  },
  "sergio-ruiz": {
    name: "Sergio Ruiz",
    role: "Locutor en Voz Deportivo",
    accent: "linear-gradient(135deg, #0ea5e9, #2563eb)",
  },
  "lina-acevedo": {
    name: "Lina Acevedo",
    role: "Redactora en Revista Artes Vivas",
    accent: "linear-gradient(135deg, #f472b6, #f9a8d4)",
  },
  "esteban-olvera": {
    name: "Esteban Olvera",
    role: "Especialista en datos urbanos",
    accent: "linear-gradient(135deg, #22c55e, #16a34a)",
  },
  "ana-beltran": {
    name: "Ana Beltrán",
    role: "Conductora en Voz Latina",
    accent: "linear-gradient(135deg, #f97316, #facc15)",
  },
};

const voiceGroups = {
  bibliotecaAbierta: ["marina-sola", "diego-marin", "laura-ribas"],
  movilidadTranquila: ["andres-gil", "gabriela-costa", "paula-garrido"],
  cienciaVecinal: ["joel-patino", "laura-ribas", "gabriela-costa"],
  culturaBarrio: ["rita-hernandez", "marco-villalba", "lina-acevedo"],
  huertosUrbanos: ["santi-nomada", "paula-garrido", "esteban-olvera"],
  viviendaJoven: ["marina-sola", "ines-fiscal", "paula-garrido"],
  temporalAtlantico: ["gabriela-costa", "santi-nomada", "ricardo-sierra"],
  jornadaCuatroDias: ["ines-fiscal", "andres-gil", "diego-marin"],
  consultoriosMoviles: ["gabriela-costa", "paula-garrido", "marco-villalba"],
  peajesUrbanos: ["andres-gil", "esteban-olvera", "paula-garrido"],
  monedasBarrio: ["marina-sola", "ines-fiscal", "diego-marin"],
  beneficiosCooperativos: ["ines-fiscal", "diego-marin", "paula-garrido"],
  comunidadesEnergeticas: ["santi-nomada", "gabriela-costa", "esteban-olvera"],
  cuotasFlexibles: ["ines-fiscal", "esteban-olvera", "joel-patino"],
  bonosVerdes: ["santi-nomada", "gabriela-costa", "paula-garrido"],
  finalLigaBarrial: ["sergio-ruiz", "andres-gil", "santi-nomada"],
  rutaCiclista: ["sergio-ruiz", "andres-gil", "paula-garrido"],
  canteraFemenina: ["sergio-ruiz", "rita-hernandez", "lina-acevedo"],
  horariosPabellones: ["sergio-ruiz", "paula-garrido", "marco-villalba"],
  ligaFantasy: ["sergio-ruiz", "joel-patino", "andres-gil"],
  festivalCine: ["lina-acevedo", "rita-hernandez", "marina-sola"],
  clubLectura: ["laura-ribas", "lina-acevedo", "rita-hernandez"],
  jamTerrazas: ["rita-hernandez", "lina-acevedo", "santi-nomada"],
  muralesMemoria: ["rita-hernandez", "paula-garrido", "marina-sola"],
  historiasPortal: ["laura-ribas", "marco-villalba", "paula-garrido"],
  mercadosSolidarios: ["ricardo-sierra", "paula-garrido", "santi-nomada"],
  eleccionesLisboa: ["ximena-cobos", "gabriela-costa", "ricardo-sierra"],
  escuelasQuito: ["joel-patino", "ximena-cobos", "paula-garrido"],
  cocinasAtenas: ["paula-garrido", "ricardo-sierra", "santi-nomada"],
  transporteBerlin: ["andres-gil", "ximena-cobos", "esteban-olvera"],
};

const exploreVoiceProfiles = {
  "marina-sola": {
    name: "Marina Solà",
    role: "Reportera en Diario Horizonte",
    accent: "linear-gradient(135deg, #2563eb, #38bdf8)",
  },
  "diego-marin": {
    name: "Diego Marín",
    role: "Vecino corresponsal en Radio Barrio",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  "laura-ribas": {
    name: "Laura Ribas",
    role: "Bibliotecaria comunitaria",
    accent: "linear-gradient(135deg, #9333ea, #6366f1)",
  },
  "andres-gil": {
    name: "Andrés Gil",
    role: "Analista de movilidad urbana",
    accent: "linear-gradient(135deg, #0ea5e9, #22d3ee)",
  },
  "rita-hernandez": {
    name: "Rita Hernández",
    role: "Fotoperiodista en Revista Urbana",
    accent: "linear-gradient(135deg, #ec4899, #f472b6)",
  },
  "santi-nomada": {
    name: "Santi Nómada",
    role: "Cronista móvil ciudadano",
    accent: "linear-gradient(135deg, #facc15, #f97316)",
  },
  "gabriela-costa": {
    name: "Gabriela Costa",
    role: "Periodista en Agencia Territorio",
    accent: "linear-gradient(135deg, #22c55e, #4ade80)",
  },
  "marco-villalba": {
    name: "Marco Villalba",
    role: "Productor en Canal Comunitario 5",
    accent: "linear-gradient(135deg, #f59e0b, #facc15)",
  },
  "ines-fiscal": {
    name: "Inés Fiscal",
    role: "Editora en Periodismo Federal",
    accent: "linear-gradient(135deg, #a855f7, #38bdf8)",
  },
  "joel-patino": {
    name: "Joel Patiño",
    role: "Divulgador en Nodo Científico",
    accent: "linear-gradient(135deg, #14b8a6, #34d399)",
  },
  "ximena-cobos": {
    name: "Ximena Cobos",
    role: "Reportera en Mundo Global",
    accent: "linear-gradient(135deg, #f43f5e, #fb7185)",
  },
  "ricardo-sierra": {
    name: "Ricardo Sierra",
    role: "Periodista en PressLatino",
    accent: "linear-gradient(135deg, #2563eb, #6366f1)",
  },
  "paula-garrido": {
    name: "Paula Garrido",
    role: "Gestora de Red Solidaria",
    accent: "linear-gradient(135deg, #6366f1, #a855f7)",
  },
  "sergio-ruiz": {
    name: "Sergio Ruiz",
    role: "Locutor en Voz Deportivo",
    accent: "linear-gradient(135deg, #0ea5e9, #2563eb)",
  },
  "lina-acevedo": {
    name: "Lina Acevedo",
    role: "Redactora en Revista Artes Vivas",
    accent: "linear-gradient(135deg, #f472b6, #f9a8d4)",
  },
  "esteban-olvera": {
    name: "Esteban Olvera",
    role: "Especialista en datos urbanos",
    accent: "linear-gradient(135deg, #22c55e, #16a34a)",
  },
  "ana-beltran": {
    name: "Ana Beltrán",
    role: "Conductora en Voz Latina",
    accent: "linear-gradient(135deg, #f97316, #facc15)",
  },
};

const voiceGroups = {
  bibliotecaAbierta: ["marina-sola", "diego-marin", "laura-ribas"],
  movilidadTranquila: ["andres-gil", "gabriela-costa", "paula-garrido"],
  cienciaVecinal: ["joel-patino", "laura-ribas", "gabriela-costa"],
  culturaBarrio: ["rita-hernandez", "marco-villalba", "lina-acevedo"],
  huertosUrbanos: ["santi-nomada", "paula-garrido", "esteban-olvera"],
  viviendaJoven: ["marina-sola", "ines-fiscal", "paula-garrido"],
  temporalAtlantico: ["gabriela-costa", "santi-nomada", "ricardo-sierra"],
  jornadaCuatroDias: ["ines-fiscal", "andres-gil", "diego-marin"],
  consultoriosMoviles: ["gabriela-costa", "paula-garrido", "marco-villalba"],
  peajesUrbanos: ["andres-gil", "esteban-olvera", "paula-garrido"],
  monedasBarrio: ["marina-sola", "ines-fiscal", "diego-marin"],
  beneficiosCooperativos: ["ines-fiscal", "diego-marin", "paula-garrido"],
  comunidadesEnergeticas: ["santi-nomada", "gabriela-costa", "esteban-olvera"],
  cuotasFlexibles: ["ines-fiscal", "esteban-olvera", "joel-patino"],
  bonosVerdes: ["santi-nomada", "gabriela-costa", "paula-garrido"],
  finalLigaBarrial: ["sergio-ruiz", "andres-gil", "santi-nomada"],
  rutaCiclista: ["sergio-ruiz", "andres-gil", "paula-garrido"],
  canteraFemenina: ["sergio-ruiz", "rita-hernandez", "lina-acevedo"],
  horariosPabellones: ["sergio-ruiz", "paula-garrido", "marco-villalba"],
  ligaFantasy: ["sergio-ruiz", "joel-patino", "andres-gil"],
  festivalCine: ["lina-acevedo", "rita-hernandez", "marina-sola"],
  clubLectura: ["laura-ribas", "lina-acevedo", "rita-hernandez"],
  jamTerrazas: ["rita-hernandez", "lina-acevedo", "santi-nomada"],
  muralesMemoria: ["rita-hernandez", "paula-garrido", "marina-sola"],
  historiasPortal: ["laura-ribas", "marco-villalba", "paula-garrido"],
  mercadosSolidarios: ["ricardo-sierra", "paula-garrido", "santi-nomada"],
  eleccionesLisboa: ["ximena-cobos", "gabriela-costa", "ricardo-sierra"],
  escuelasQuito: ["joel-patino", "ximena-cobos", "paula-garrido"],
  cocinasAtenas: ["paula-garrido", "ricardo-sierra", "santi-nomada"],
  transporteBerlin: ["andres-gil", "ximena-cobos", "esteban-olvera"],
};

const exploreTabs = [
  { id: "para-ti", label: "Para ti" },
  { id: "actualidad", label: "Actualidad" },
  { id: "economia", label: "Economía" },
  { id: "deportes", label: "Deportes" },
  { id: "cultura", label: "Cultura" },
  { id: "internacional", label: "Internacional" },
];

const exploreTimelines = {
  "para-ti": {
    entries: [
      {
        id: "para-ti-spotlight",
        topic: "Vecinos convierten una estación abandonada en biblioteca abierta",
        description:
          "Más de 80 voluntarios del barrio de Santa Bárbara organizan turnos para mantener el espacio abierto y compartir libros donados.",
        activity: "28,4 mil publicaciones",
        voices: voiceGroups.bibliotecaAbierta,
        media: {
          src: libraryReadingImg,
          alt: "Personas voluntarias ordenan libros en la biblioteca vecinal.",
        },
      },
      {
        id: "para-ti-1",
        topic: "#EstacionViva",
        description:
          "Residentes comparten fotos de la biblioteca comunitaria recién inaugurada.",
        activity: "21,9 mil publicaciones",
        voices: voiceGroups.bibliotecaAbierta,
      },
      {
        id: "para-ti-2",
        topic: "Plazas sin coches",
        description:
          "Urbanistas amateurs y repartidores comentan el plan piloto de calles tranquilas.",
        activity: "19,7 mil publicaciones",
        voices: voiceGroups.movilidadTranquila,
      },
      {
        id: "para-ti-3",
        topic: "Mapas de calor vecinales",
        description:
          "Estudiantes y bomberos colaboran para localizar zonas sin sombra durante el verano.",
        activity: "12,3 mil publicaciones",
        voices: voiceGroups.cienciaVecinal,
      },
      {
        id: "para-ti-4",
        topic: "Mercadillo editorial independiente",
        description:
          "Autores autoeditados y librerías de barrio relatan ventas récord del fin de semana.",
        activity: "9,1 mil publicaciones",
        voices: voiceGroups.culturaBarrio,
      },
      {
        id: "para-ti-5",
        topic: "Huertos en azoteas",
        description:
          "Comunidades de vecinos comparten cosechas y tutoriales de riego eficiente.",
        activity: "7,4 mil publicaciones",
        voices: voiceGroups.huertosUrbanos,
      },
    ],
  },
  actualidad: {
    entries: [
      {
        id: "actualidad-spotlight",
        topic: "Reporteras locales narran la riada en Girona",
        description:
          "Equipos de protección civil y vecinas transmiten en directo la crecida del Ter y coordinan centros de ayuda.",
        activity: "Cobertura en directo",
        voices: voiceGroups.temporalAtlantico,
        media: {
          src: floodResponseImg,
          alt: "Mapa colaborativo con actualizaciones del temporal en Girona.",
        },
      },
      {
        id: "actualidad-1",
        topic: "Plan de vivienda joven",
        description:
          "Inquilinos y propietarias debaten ayudas directas al alquiler en ciudades saturadas.",
        activity: "23,2 mil publicaciones",
        voices: voiceGroups.viviendaJoven,
      },
      {
        id: "actualidad-2",
        topic: "Temporal atlántico",
        description:
          "Marineros y meteorólogos ciudadanos comparten avisos desde la costa noroeste.",
        activity: "17,5 mil publicaciones",
        voices: voiceGroups.temporalAtlantico,
      },
      {
        id: "actualidad-3",
        topic: "Semana laboral de cuatro días",
        description:
          "Pequeñas empresas y autónomos relatan pruebas piloto en Valencia y Bilbao.",
        activity: "14,8 mil publicaciones",
        voices: voiceGroups.jornadaCuatroDias,
      },
      {
        id: "actualidad-4",
        topic: "Consultorios móviles",
        description:
          "Personal sanitario y asociaciones gitanas anuncian rutas médicas por pueblos.",
        activity: "10,6 mil publicaciones",
        voices: voiceGroups.consultoriosMoviles,
      },
      {
        id: "actualidad-5",
        topic: "Peajes urbanos",
        description:
          "Taxistas, ciclistas y comercios debaten la propuesta de Madrid centro.",
        activity: "9,9 mil publicaciones",
        voices: voiceGroups.peajesUrbanos,
      },
    ],
  },
  economia: {
    entries: [
      {
        id: "economia-spotlight",
        topic: "Cooperativa textil lanza bonos vecinales",
        description:
          "Costureras de Terrassa ofrecen retornos en prendas personalizadas a cambio de inversión comunitaria.",
        activity: "8,5 mil publicaciones",
        voices: voiceGroups.beneficiosCooperativos,
        media: {
          src: textileCoopImg,
          alt: "Telares comunitarios financiados por bonos vecinales.",
        },
      },
      {
        id: "economia-1",
        topic: "Monedas de barrio",
        description:
          "Comerciantes de Sevilla celebran diez años de la moneda Giralda.",
        activity: "15,4 mil publicaciones",
        voices: voiceGroups.monedasBarrio,
      },
      {
        id: "economia-2",
        topic: "Reparto de beneficios",
        description:
          "Panaderías familiares explican cómo reparten dividendos entre empleados.",
        activity: "13,1 mil publicaciones",
        voices: voiceGroups.beneficiosCooperativos,
      },
      {
        id: "economia-3",
        topic: "Comunidades energéticas",
        description:
          "Agricultores, instaladores y vecinos muestran cómo reducen la factura eléctrica.",
        activity: "11,3 mil publicaciones",
        voices: voiceGroups.comunidadesEnergeticas,
      },
      {
        id: "economia-4",
        topic: "Cuotas flexibles",
        description:
          "Diseñadoras y fontaneros comentan cambios en la base de cotización.",
        activity: "8,7 mil publicaciones",
        voices: voiceGroups.cuotasFlexibles,
      },
      {
        id: "economia-5",
        topic: "Bonos verdes comunitarios",
        description:
          "Plataformas cooperativas financian cubiertas solares en colegios públicos.",
        activity: "7,9 mil publicaciones",
        voices: voiceGroups.bonosVerdes,
      },
    ],
  },
  deportes: {
    entries: [
      {
        id: "deportes-spotlight",
        topic: "Peñas femeninas retransmiten su torneo",
        description:
          "Once equipos autogestionados emiten desde sus móviles y comparten estadísticas en directo.",
        activity: "Cobertura colaborativa",
        voices: voiceGroups.finalLigaBarrial,
        media: {
          src: futsalBroadcastImg,
          alt: "Jugadoras de fútbol sala celebran una retransmisión comunitaria.",
        },
      },
      {
        id: "deportes-1",
        topic: "Final de liga vecinal",
        description:
          "Narradores amateurs narran el gol decisivo del Atlético La Latina.",
        activity: "26,8 mil publicaciones",
        voices: voiceGroups.finalLigaBarrial,
      },
      {
        id: "deportes-2",
        topic: "Ruta ciclista solidaria",
        description:
          "Ciclistas aficionados transmiten su trayecto Zaragoza-Pirineos para recaudar fondos.",
        activity: "18,1 mil publicaciones",
        voices: voiceGroups.rutaCiclista,
      },
      {
        id: "deportes-3",
        topic: "Cantera femenina",
        description:
          "Familias y entrenadoras celebran el ascenso del Club Miraflores.",
        activity: "14,6 mil publicaciones",
        voices: voiceGroups.canteraFemenina,
      },
      {
        id: "deportes-4",
        topic: "Horarios de pabellones",
        description:
          "Clubes escolares piden ampliar el acceso nocturno con testimonios de jugadoras.",
        activity: "9,8 mil publicaciones",
        voices: voiceGroups.horariosPabellones,
      },
      {
        id: "deportes-5",
        topic: "Liga de barrio fantasy",
        description:
          "Usuarios publican estadísticas colaborativas de su liga virtual semanal.",
        activity: "8,2 mil publicaciones",
        voices: voiceGroups.ligaFantasy,
      },
    ],
  },
  cultura: {
    entries: [
      {
        id: "cultura-spotlight",
        topic: "Teatro comunitario ocupa la antigua fábrica",
        description:
          "Actrices amateurs y asociaciones de memoria histórica estrenan obra sobre el barrio obrero.",
        activity: "4,2 mil publicaciones",
        voices: voiceGroups.festivalCine,
        media: {
          src: theatreFactoryImg,
          alt: "Escenario improvisado en la antigua fábrica de harinas.",
        },
      },
      {
        id: "cultura-1",
        topic: "Festival de cine barrial",
        description:
          "Directorxs independientes proyectan cortos grabados con móviles.",
        activity: "16,5 mil publicaciones",
        voices: voiceGroups.festivalCine,
      },
      {
        id: "cultura-2",
        topic: "Club de lectura virtual",
        description:
          "Bibliotecarias y estudiantes analizan novelas latinoamericanas.",
        activity: "13,4 mil publicaciones",
        voices: voiceGroups.clubLectura,
      },
      {
        id: "cultura-3",
        topic: "Jam session en terrazas",
        description:
          "Músicos autodidactas retransmiten conciertos colaborativos al atardecer.",
        activity: "11,1 mil publicaciones",
        voices: voiceGroups.jamTerrazas,
      },
      {
        id: "cultura-4",
        topic: "Murales por la memoria",
        description:
          "Artistas barriales documentan murales participativos en Málaga.",
        activity: "8,9 mil publicaciones",
        voices: voiceGroups.muralesMemoria,
      },
      {
        id: "cultura-5",
        topic: "Historias de mi portal",
        description:
          "Vecinas cuentan anécdotas del edificio y recuperan su archivo familiar.",
        activity: "6,8 mil publicaciones",
        voices: voiceGroups.historiasPortal,
      },
    ],
  },
  internacional: {
    entries: [
      {
        id: "internacional-spotlight",
        topic: "Colectivos migrantes refuerzan red de apoyo en Lisboa",
        description:
          "Personas cuidadoras organizan un mapa colaborativo con alojamiento temporal y asesoría legal.",
        activity: "3,6 mil publicaciones",
        voices: voiceGroups.mercadosSolidarios,
        media: {
          src: supportNetworkImg,
          alt: "Mapa comunitario que conecta redes de apoyo para migrantes.",
        },
      },
      {
        id: "internacional-1",
        topic: "#MercadosSolidarios",
        description:
          "Organizaciones vecinales en Montevideo organizan ferias de trueque con relatores locales.",
        activity: "21,2 mil publicaciones",
        voices: voiceGroups.mercadosSolidarios,
      },
      {
        id: "internacional-2",
        topic: "Elecciones municipales en Lisboa",
        description:
          "Periodistas independientes y taxistas informan sobre participación de barrios periféricos.",
        activity: "17,9 mil publicaciones",
        voices: voiceGroups.eleccionesLisboa,
      },
      {
        id: "internacional-3",
        topic: "Escuelas bilingües en Quito",
        description:
          "Docentes y familias migrantes comparten recursos para nuevas aulas interculturales.",
        activity: "12,2 mil publicaciones",
        voices: voiceGroups.escuelasQuito,
      },
      {
        id: "internacional-4",
        topic: "Cocinas comunitarias en Atenas",
        description:
          "Voluntarias publican recetas y necesidades de sus centros de apoyo.",
        activity: "9,5 mil publicaciones",
        voices: voiceGroups.cocinasAtenas,
      },
      {
        id: "internacional-5",
        topic: "Transporte público en Berlín",
        description:
          "Pasajeras, conductores y makers analizan la ampliación de carriles bici.",
        activity: "8,3 mil publicaciones",
        voices: voiceGroups.transporteBerlin,
      },
    ],
  },
};

const communityVoices = [
  {
    id: "voice-1",
    name: "María Ruiz",
    handle: "@MariaCuenta",
    bio: "Crónicas desde los mercados municipales de Sevilla.",
    accent: "linear-gradient(135deg, #2563eb, #60a5fa)",
  },
  {
    id: "voice-2",
    name: "Raúl Pacheco",
    handle: "@ReporteroKM0",
    bio: "Bombero voluntario que retransmite emergencias y prevención.",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  {
    id: "voice-3",
    name: "Sandra Delgado",
    handle: "@NotasDeTeatro",
    bio: "Dramaturga amateur que abre ensayos comunitarios.",
    accent: "linear-gradient(135deg, #a855f7, #6366f1)",
  },
  {
    id: "voice-4",
    name: "Óscar Benítez",
    handle: "@HuertoEnAzotea",
    bio: "Tips diarios para cultivar verduras en edificios altos.",
    accent: "linear-gradient(135deg, #22c55e, #14b8a6)",
  },
];

const livePanels = [
  {
    id: "live-1",
    title: "Mesa abierta sobre transporte público",
    meta: "Hoy · 20:00",
  },
  {
    id: "live-2",
    title: "Asamblea virtual de cooperativas energéticas",
    meta: "Mañana · 18:30",
  },
  {
    id: "live-3",
    title: "Cobertura colaborativa del temporal en Girona",
    meta: "En directo",
  },
];

const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
}) {
  const [activeTab, setActiveTab] = useState("para-ti");

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  const timelineEntries = activeTimeline.entries ?? [];

  const handleNavigate = (label) => {
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    onRequestAddNews?.();
  };

  return (
    <div className={`${layoutStyles.page} ${styles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${styles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${styles.contentArea}`.trim()}
        >
          <section className={styles.exploreFeed} aria-label="Descubrimiento">
            <div className={styles.scrollArea}>
              <header className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Explorar</h1>
                <label className={styles.search}>
                  <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                  <input
                    type="search"
                    placeholder="Buscar noticias"
                    aria-label="Buscar noticias"
                  />
                </label>
              </header>

              <div
                className={styles.tablist}
                role="tablist"
                aria-label="Secciones de exploración"
              >
                {exploreTabs.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`${styles.tabButton} ${
                        isActive ? styles.tabButtonActive : ""
                      }`.trim()}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className={styles.timeline}>
                <div className={styles.mainColumn}>
                  <section
                    className={styles.trendSection}
                    aria-label="Temas destacados"
                  >
                    <ul className={styles.trendList}>
                      {timelineEntries.map((trend) => {
                        const voiceProfiles = (trend.voices ?? [])
                          .map((id) => exploreVoiceProfiles[id])
                          .filter(Boolean);
                        const voiceNames = voiceProfiles.map(
                          (profile) => profile.name
                        );
                        const voiceGroupProps = voiceProfiles.length
                          ? {
                              role: "group",
                              "aria-label": `Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`,
                            }
                          : { "aria-hidden": true };

                        const trendItemClasses = [styles.trendItem];

                        if (trend.media?.src) {
                          trendItemClasses.push(styles.trendItemWithMedia);
                        }

                        return (
                          <li
                            key={trend.id}
                            className={trendItemClasses.join(" ")}
                          >
                            <div className={styles.trendText}>
                              <span className={styles.trendTopic}>{trend.topic}</span>
                              <p className={styles.trendDescription}>{trend.description}</p>
                              {(voiceProfiles.length > 0 || trend.activity) && (
                                <div className={styles.trendFooter}>
                                  {voiceProfiles.length > 0 && (
                                    <div
                                      className={styles.trendAvatars}
                                      {...voiceGroupProps}
                                    >
                                      {voiceProfiles.map((profile, index) => (
                                        <span
                                          key={`${trend.id}-${profile.name}-${index}`}
                                          className={styles.trendAvatar}
                                          style={{
                                            "--trend-avatar-accent":
                                              profile.accent ??
                                              "linear-gradient(135deg, #2563eb, #38bdf8)",
                                          }}
                                          aria-hidden="true"
                                          title={`${profile.name} · ${profile.role}`}
                                        >
                                          {getInitials(profile.name)}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {trend.activity && (
                                    <div className={styles.trendActivity}>
                                      {voiceProfiles.length > 0 && (
                                        <span
                                          className={styles.trendBullet}
                                          aria-hidden="true"
                                        >
                                          &middot;
                                        </span>
                                      )}
                                      <span className={styles.trendActivityText}>
                                        {trend.activity}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            {trend.media?.src && (
                              <figure className={styles.trendMedia}>
                                <img
                                  src={trend.media.src}
                                  alt={trend.media.alt ?? ""}
                                  loading="lazy"
                                />
                              </figure>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    <button type="button" className={styles.showMore}>
                      Mostrar más
                    </button>
                  </section>
                </div>
              </div>
            </div>
          </section>

          <aside className={styles.rightRail} aria-label="Comunidad">
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Creadoras destacadas</h2>
              <ul className={styles.voiceList}>
                {communityVoices.map((voice) => (
                  <li key={voice.id} className={styles.voiceItem}>
                    <div
                      className={styles.voiceAvatar}
                      aria-hidden="true"
                      style={{ "--voice-accent": voice.accent }}
                    >
                      {getInitials(voice.name)}
                    </div>
                    <div className={styles.voiceInfo}>
                      <span className={styles.voiceName}>{voice.name}</span>
                      <span className={styles.voiceHandle}>{voice.handle}</span>
                      <p className={styles.voiceBio}>{voice.bio}</p>
                    </div>
                    <button type="button" className={styles.voiceAction}>
                      Seguir
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.showMoreLink}>
                Ver todas las recomendaciones
              </button>
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Eventos en vivo</h2>
              <ul className={styles.liveList}>
                {livePanels.map((panel) => (
                  <li key={panel.id} className={styles.liveItem}>
                    <span className={styles.liveTitle}>{panel.title}</span>
                    <span className={styles.liveMeta}>{panel.meta}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.showMoreLink}>
                Explorar agenda completa
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
