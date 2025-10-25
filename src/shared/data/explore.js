export const exploreVoiceProfiles = {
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
  // Nuevos grupos para las coberturas científicas creadas en esta iteración.
  laboratoriosMoviles: ["joel-patino", "gabriela-costa", "esteban-olvera"],
  sensoresCiudadanos: ["esteban-olvera", "joel-patino", "paula-garrido"],
  datosAbiertos: ["ines-fiscal", "joel-patino", "esteban-olvera"],
  roboticaEscolar: ["joel-patino", "laura-ribas", "gabriela-costa"],
};

// Reordenamos las pestañas para reflejar la jerarquía editorial
// solicitada: la cobertura internacional abre la lectura y las
// piezas personalizadas se reservan para el cierre.
export const exploreTabs = [
  { id: "internacional", label: "Internacional" },
  { id: "nacional", label: "Nacional" },
  { id: "politica", label: "Política" },
  { id: "economia", label: "Economía" },
  { id: "sociedad", label: "Sociedad" },
  { id: "local", label: "Local" },
  { id: "ciencia", label: "Ciencia" },
  { id: "cultura", label: "Cultura" },
  { id: "deportes", label: "Deportes" },
  { id: "para-ti", label: "Para ti" },
];

// Cada línea temporal agrupa los temas de la sección correspondiente y
// reemplaza los datos genéricos anteriores por relatos que encajan con
// las nuevas categorías editoriales.
export const exploreTimelines = {
  internacional: {
    entries: [
      {
        id: "internacional-spotlight",
        topic: "Colectivos migrantes refuerzan red de apoyo en Lisboa",
        description:
          "Personas cuidadoras organizan un mapa colaborativo con alojamiento temporal y asesoría legal.",
        activity: "3,6 mil publicaciones",
        voices: voiceGroups.mercadosSolidarios,
        media: "https://images.unsplash.com/photo-1509098681029-b45e9c845022?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas de distintas nacionalidades reunidas alrededor de una mesa organizando apoyo comunitario.",
      },
      {
        id: "internacional-1",
        topic: "#MercadosSolidarios",
        description:
          "Organizaciones vecinales en Montevideo organizan ferias de trueque con relatores locales.",
        activity: "21,2 mil publicaciones",
        voices: voiceGroups.mercadosSolidarios,
        media: "https://images.unsplash.com/photo-1505965888643-34fa3e51d2dd?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Puestos de comida y cooperativistas atendiendo una feria solidaria al aire libre.",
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
        media: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Niñas y niños estudiando juntos en un aula bilingüe con murales coloridos.",
      },
      {
        id: "internacional-4",
        topic: "Cocinas comunitarias en Atenas",
        description:
          "Voluntarias publican recetas y necesidades de sus centros de apoyo.",
        activity: "9,5 mil publicaciones",
        voices: voiceGroups.cocinasAtenas,
        media: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Voluntarias sirviendo comida en una cocina comunitaria.",
      },
      {
        id: "internacional-5",
        topic: "Transporte público en Berlín",
        description:
          "Pasajeras, conductores y makers analizan la ampliación de carriles bici.",
        activity: "8,3 mil publicaciones",
        voices: voiceGroups.transporteBerlin,
        media: "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Pasajeros suben a un tranvía moderno en una parada urbana de Berlín.",
      },
    ],
  },
  nacional: {
    entries: [
      {
        id: "nacional-spotlight",
        topic: "Reporteras locales narran la riada en Girona",
        description:
          "Equipos de protección civil y vecinas transmiten en directo la crecida del Ter y coordinan centros de ayuda.",
        activity: "Cobertura en directo",
        voices: voiceGroups.temporalAtlantico,
        media: "https://images.unsplash.com/photo-1582719478173-2cf4e7c2ed4c?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Voluntarios coordinan suministros frente a pantallas con mapas meteorológicos.",
      },
      {
        id: "nacional-1",
        topic: "Plan estatal de vivienda joven",
        description:
          "Inquilinos y propietarias debaten ayudas directas al alquiler en ciudades saturadas.",
        activity: "23,2 mil publicaciones",
        voices: voiceGroups.viviendaJoven,
      },
      {
        id: "nacional-2",
        topic: "Temporal atlántico",
        description:
          "Marineros y meteorólogos ciudadanos comparten avisos desde la costa noroeste.",
        activity: "17,5 mil publicaciones",
        voices: voiceGroups.temporalAtlantico,
      },
      {
        id: "nacional-3",
        topic: "Semana laboral de cuatro días",
        description:
          "Pequeñas empresas y autónomos relatan pruebas piloto en Valencia y Bilbao.",
        activity: "14,8 mil publicaciones",
        voices: voiceGroups.jornadaCuatroDias,
        media: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas conversando en una oficina luminosa durante una reunión informal.",
      },
      {
        id: "nacional-4",
        topic: "Consultorios móviles",
        description:
          "Personal sanitario y asociaciones gitanas anuncian rutas médicas por pueblos.",
        activity: "10,6 mil publicaciones",
        voices: voiceGroups.consultoriosMoviles,
        media: "https://images.unsplash.com/photo-1600959907703-125ba1374a12?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personal médico revisa material dentro de una unidad móvil de salud.",
      },
      {
        id: "nacional-5",
        topic: "Peajes urbanos",
        description:
          "Taxistas, ciclistas y comercios debaten la propuesta de Madrid centro.",
        activity: "9,9 mil publicaciones",
        voices: voiceGroups.peajesUrbanos,
      },
    ],
  },
  politica: {
    entries: [
      {
        id: "politica-spotlight",
        topic: "Debate sobre pacto climático en el Congreso",
        description:
          "Portavoces de energía y organizaciones ecologistas discuten el nuevo calendario de reducción de emisiones.",
        activity: "Cobertura minuto a minuto",
        voices: voiceGroups.bonosVerdes,
        media: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Representantes parlamentarios conversan en un hemiciclo iluminado.",
      },
      {
        id: "politica-1",
        topic: "Negociación de presupuestos",
        description:
          "Economistas del tercer sector analizan los acuerdos entre bloques y su impacto territorial.",
        activity: "18,4 mil publicaciones",
        voices: voiceGroups.cuotasFlexibles,
      },
      {
        id: "politica-2",
        topic: "Reforma de financiación autonómica",
        description:
          "Gobiernos regionales y alcaldías difunden sus propuestas para el nuevo reparto.",
        activity: "15,1 mil publicaciones",
        voices: voiceGroups.viviendaJoven,
      },
      {
        id: "politica-3",
        topic: "Agenda de movilidad sostenible",
        description:
          "Plataformas ciclistas y sindicatos del transporte participan en la comisión mixta.",
        activity: "12,7 mil publicaciones",
        voices: voiceGroups.movilidadTranquila,
        media: "https://images.unsplash.com/photo-1530533718754-001d2668365a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Representantes ciudadanos muestran planos de movilidad frente a periodistas.",
      },
      {
        id: "politica-4",
        topic: "Pacto por la transparencia municipal",
        description:
          "Organizaciones vecinales exigen publicar agendas y contratos abiertos en todas las capitales.",
        activity: "9,6 mil publicaciones",
        voices: voiceGroups.historiasPortal,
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
        media: "https://images.unsplash.com/photo-1530023367847-a683933f4177?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Costureras trabajan juntas frente a máquinas de coser en un taller compartido.",
      },
      {
        id: "economia-1",
        topic: "Monedas de barrio",
        description:
          "Comerciantes de Sevilla celebran diez años de la moneda Giralda.",
        activity: "15,4 mil publicaciones",
        voices: voiceGroups.monedasBarrio,
        media: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Clientes interactúan en un mercado de barrio con puestos de productos frescos.",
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
        media: "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Paneles solares instalados sobre tejados residenciales iluminados por el sol.",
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
  sociedad: {
    entries: [
      {
        id: "sociedad-spotlight",
        topic: "Redes de cuidados organizan turnos solidarios",
        description:
          "Asociaciones de barrios coordinan voluntariado para acompañar a personas mayores que viven solas.",
        activity: "22,1 mil publicaciones",
        voices: voiceGroups.huertosUrbanos,
        media: "https://images.unsplash.com/photo-1526662092594-e98c1e356d6a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas voluntarias reparten comida y medicinas en un centro vecinal.",
      },
      {
        id: "sociedad-1",
        topic: "Escuelas abren patios comunitarios",
        description:
          "AMPAs comparten turnos para que niñas y niños jueguen en espacios seguros tras las clases.",
        activity: "17,2 mil publicaciones",
        voices: voiceGroups.clubLectura,
      },
      {
        id: "sociedad-2",
        topic: "Mercados solidarios recorren la ciudad",
        description:
          "Colectivos migrantes presentan sus circuitos de alimentos asequibles.",
        activity: "14,9 mil publicaciones",
        voices: voiceGroups.mercadosSolidarios,
      },
      {
        id: "sociedad-3",
        topic: "Bibliotecas populares itinerantes",
        description:
          "Voluntariado cultural instala estanterías móviles en plazas con libros donados.",
        activity: "11,4 mil publicaciones",
        voices: voiceGroups.bibliotecaAbierta,
        media: "https://images.unsplash.com/photo-1502139214982-d0ad755818d8?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Autoras independientes acomodando libros y láminas en un mercadillo al aire libre.",
      },
      {
        id: "sociedad-4",
        topic: "Puentes vecinales contra la soledad",
        description:
          "Podcast comunitarios entrevistan a personas que recuperaron su red de amistades.",
        activity: "9,3 mil publicaciones",
        voices: voiceGroups.historiasPortal,
      },
    ],
  },
  local: {
    entries: [
      {
        id: "local-spotlight",
        topic: "Vecinos convierten una estación abandonada en biblioteca abierta",
        description:
          "Más de 80 voluntarios del barrio de Santa Bárbara organizan turnos para mantener el espacio abierto y compartir libros donados.",
        activity: "28,4 mil publicaciones",
        voices: voiceGroups.bibliotecaAbierta,
        media: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas voluntarias ordenan libros y clasifican ejemplares en una biblioteca comunitaria.",
      },
      {
        id: "local-1",
        topic: "Plazas sin coches",
        description:
          "Urbanistas amateurs y repartidores comentan el plan piloto de calles tranquilas.",
        activity: "19,7 mil publicaciones",
        voices: voiceGroups.movilidadTranquila,
        media: "https://images.unsplash.com/photo-1529429617124-aee212917fde?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas caminando y usando la bicicleta en una calle peatonal con bancos y vegetación.",
      },
      {
        id: "local-2",
        topic: "Mercadillo editorial independiente",
        description:
          "Autores autoeditados y librerías de barrio relatan ventas récord del fin de semana.",
        activity: "9,1 mil publicaciones",
        voices: voiceGroups.culturaBarrio,
        media: "https://images.unsplash.com/photo-1502139214982-d0ad755818d8?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Autoras independientes acomodando libros y láminas en un mercadillo al aire libre.",
      },
      {
        id: "local-3",
        topic: "Huertos en azoteas",
        description:
          "Comunidades de vecinos comparten cosechas y tutoriales de riego eficiente.",
        activity: "7,4 mil publicaciones",
        voices: voiceGroups.huertosUrbanos,
        media: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Hortalizas creciendo en bancales urbanos colocados sobre una azotea con vistas a la ciudad.",
      },
      {
        id: "local-4",
        topic: "Red de movilidad escolar",
        description:
          "AMPAs organizan pedibuses para que el alumnado camine junto hasta el colegio.",
        activity: "5,8 mil publicaciones",
        voices: voiceGroups.movilidadTranquila,
      },
    ],
  },
  ciencia: {
    entries: [
      {
        id: "ciencia-spotlight",
        topic: "Ciencia vecinal mapea islas de calor",
        description:
          "Estudiantes y bomberos colaboran para localizar zonas sin sombra durante el verano.",
        activity: "12,3 mil publicaciones",
        voices: voiceGroups.cienciaVecinal,
        media: "https://images.unsplash.com/photo-1529429617124-aee212917fde?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas caminando y usando la bicicleta en una calle peatonal con bancos y vegetación.",
      },
      {
        id: "ciencia-1",
        topic: "Laboratorios móviles en barrios",
        description:
          "Equipos universitarios comparten talleres de energía y reciclaje en plazas.",
        activity: "10,2 mil publicaciones",
        voices: voiceGroups.laboratoriosMoviles,
      },
      {
        id: "ciencia-2",
        topic: "Estaciones ciudadanas de calidad del aire",
        description:
          "Makers y escuelas instalan sensores DIY para medir contaminación en avenidas.",
        activity: "8,6 mil publicaciones",
        voices: voiceGroups.sensoresCiudadanos,
      },
      {
        id: "ciencia-3",
        topic: "Talleres de datos abiertos",
        description:
          "Hackers cívicos enseñan a descargar y analizar datasets municipales.",
        activity: "7,9 mil publicaciones",
        voices: voiceGroups.datosAbiertos,
      },
      {
        id: "ciencia-4",
        topic: "Clubes escolares de robótica",
        description:
          "Profesorado comparte tutoriales para montar robots con materiales reciclados.",
        activity: "6,5 mil publicaciones",
        voices: voiceGroups.roboticaEscolar,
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
        media: "https://images.unsplash.com/photo-1529158062015-cad636e69505?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Elenco teatral saluda desde un escenario improvisado en una nave industrial.",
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
        media: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas conectadas en videollamada mientras leen libros en casa.",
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
        media: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Vecinas compartiendo fotografías familiares en el portal de un edificio.",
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
        media: "https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Equipo de fútbol sala femenino celebrando un gol frente a la grada.",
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
        media: "https://images.unsplash.com/photo-1525104885119-8806dd94ad58?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Pelotón de ciclistas avanzando por una carretera de montaña.",
      },
      {
        id: "deportes-3",
        topic: "Cantera femenina",
        description:
          "Familias y entrenadoras celebran el ascenso del Club Miraflores.",
        activity: "14,6 mil publicaciones",
        voices: voiceGroups.canteraFemenina,
        media: "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Niñas futbolistas reunidas en círculo durante una charla técnica.",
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
  "para-ti": {
    entries: [
      {
        id: "para-ti-spotlight",
        topic: "Tu barrio propone una agenda colaborativa",
        description:
          "La red de vecinas comparte los eventos destacados y los recursos útiles que coinciden con tus intereses guardados.",
        activity: "Actualización personalizada",
        voices: voiceGroups.historiasPortal,
        media: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Persona revisando eventos vecinales en el móvil junto a un cuaderno de notas.",
      },
      {
        id: "para-ti-1",
        topic: "Comida colaborativa cercana",
        description:
          "Huertos urbanos de tu distrito ofrecen cestas de temporada reservables desde la app.",
        activity: "11 productores recomendados",
        voices: voiceGroups.huertosUrbanos,
      },
      {
        id: "para-ti-2",
        topic: "Alertas de movilidad",
        description:
          "Las calles que sigues registran cortes puntuales por obras y eventos culturales.",
        activity: "4 avisos nuevos",
        voices: voiceGroups.movilidadTranquila,
      },
      {
        id: "para-ti-3",
        topic: "Cursos recomendados",
        description:
          "Centros cívicos cercanos ofrecen talleres de periodismo ciudadano y podcasting.",
        activity: "6 plazas disponibles",
        voices: voiceGroups.culturaBarrio,
      },
      {
        id: "para-ti-4",
        topic: "Foros de tu comunidad",
        description:
          "Nuevos debates abiertos sobre movilidad inclusiva y cultura comunitaria que sigues habitualmente.",
        activity: "3 conversaciones activas",
        voices: voiceGroups.movilidadTranquila,
      },
      {
        id: "para-ti-5",
        topic: "Personas a las que sigues",
        description:
          "Tus periodistas ciudadanos favoritos han publicado nuevas crónicas multimedia.",
        activity: "7 perfiles destacados",
        voices: voiceGroups.jamTerrazas,
      },
    ],
  },
};

export const communityVoices = [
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

export const livePanels = [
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
