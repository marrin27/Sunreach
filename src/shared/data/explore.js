export const exploreVoiceProfiles = {
  "marina-sola": {
    name: "Marina Solà",
    role: "Corresponsal en Diario Horizonte",
    accent: "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
  },
  "diego-marin": {
    name: "Diego Marín",
    role: "Editor en Radio Urbana",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  "laura-ribas": {
    name: "Laura Ribas",
    role: "Coordinadora cultural en Cadena Mediterránea",
    accent: "linear-gradient(135deg, #9333ea, #2563eb)", // Azul corporativo unificado
  },
  "andres-gil": {
    name: "Andrés Gil",
    role: "Analista de movilidad en el Instituto Metropolitano",
    accent: "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
  },
  "rita-hernandez": {
    name: "Rita Hernández",
    role: "Fotoperiodista en Revista Urbana",
    accent: "linear-gradient(135deg, #ec4899, #f472b6)",
  },
  "santi-nomada": {
    name: "Santi Nómada",
    role: "Enviado especial de Canal Continental",
    accent: "linear-gradient(135deg, #facc15, #f97316)",
  },
  "gabriela-costa": {
    name: "Gabriela Costa",
    role: "Periodista en Agencia Territorio",
    accent: "linear-gradient(135deg, #22c55e, #4ade80)",
  },
  "marco-villalba": {
    name: "Marco Villalba",
    role: "Productor ejecutivo en Canal 5 Noticias",
    accent: "linear-gradient(135deg, #f59e0b, #facc15)",
  },
  "ines-fiscal": {
    name: "Inés Fiscal",
    role: "Editora en Periodismo Federal",
    accent: "linear-gradient(135deg, #a855f7, #2563eb)", // Azul corporativo unificado
  },
  "joel-patino": {
    name: "Joel Patiño",
    role: "Investigador asociado en Nodo Científico",
    accent: "linear-gradient(135deg, #14b8a6, #34d399)",
  },
  "ximena-cobos": {
    name: "Ximena Cobos",
    role: "Corresponsal en Mundo Global",
    accent: "linear-gradient(135deg, #f43f5e, #fb7185)",
  },
  "ricardo-sierra": {
    name: "Ricardo Sierra",
    role: "Analista internacional en PressLatino",
    accent: "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
  },
  "paula-garrido": {
    name: "Paula Garrido",
    role: "Directora de proyectos en Fundación Horizonte",
    accent: "linear-gradient(135deg, #2563eb, #a855f7)", // Azul corporativo unificado
  },
  "sergio-ruiz": {
    name: "Sergio Ruiz",
    role: "Locutor en Voz Deportivo",
    accent: "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
  },
  "lina-acevedo": {
    name: "Lina Acevedo",
    role: "Redactora en Revista Artes Vivas",
    accent: "linear-gradient(135deg, #f472b6, #f9a8d4)",
  },
  "esteban-olvera": {
    name: "Esteban Olvera",
    role: "Especialista en datos urbanos del Observatorio Metropolitano",
    accent: "linear-gradient(135deg, #22c55e, #16a34a)",
  },
  "ana-beltran": {
    name: "Ana Beltrán",
    role: "Conductora en Voz Latina",
    accent: "linear-gradient(135deg, #f97316, #facc15)",
  },
};

const voiceGroups = {
  europaEnergia: ["gabriela-costa", "ricardo-sierra", "ines-fiscal"],
  g20Economia: ["marina-sola", "ricardo-sierra", "joel-patino"],
  lisboaMunicipales: ["ximena-cobos", "gabriela-costa", "ricardo-sierra"],
  quitoEducacion: ["joel-patino", "ximena-cobos", "paula-garrido"],
  atenasAcogida: ["gabriela-costa", "santi-nomada", "marina-sola"],
  berlinTransporte: ["andres-gil", "esteban-olvera", "paula-garrido"],
  gironaEmergencia: ["santi-nomada", "gabriela-costa", "diego-marin"],
  viviendaPlan: ["ines-fiscal", "paula-garrido", "marina-sola"],
  temporalAtlantico: ["gabriela-costa", "santi-nomada", "ricardo-sierra"],
  jornadaCuatroDias: ["ines-fiscal", "andres-gil", "diego-marin"],
  saludMovil: ["gabriela-costa", "marco-villalba", "paula-garrido"],
  peajesUrbanos: ["andres-gil", "esteban-olvera", "paula-garrido"],
  pactoClimatico: ["ines-fiscal", "gabriela-costa", "paula-garrido"],
  negociacionPresupuestos: ["ines-fiscal", "marina-sola", "diego-marin"],
  financiacionAutonomica: ["marina-sola", "paula-garrido", "ricardo-sierra"],
  movilidadCongreso: ["andres-gil", "joel-patino", "gabriela-costa"],
  transparenciaMunicipal: ["marina-sola", "laura-ribas", "paula-garrido"],
  industriaTextil: ["marina-sola", "rita-hernandez", "paula-garrido"],
  monedasLocales: ["marina-sola", "gabriela-costa", "paula-garrido"],
  repartoBeneficios: ["ines-fiscal", "diego-marin", "paula-garrido"],
  energiaCompartida: ["santi-nomada", "gabriela-costa", "esteban-olvera"],
  cuotasFlexibles: ["ines-fiscal", "esteban-olvera", "joel-patino"],
  bonosVerdes: ["gabriela-costa", "paula-garrido", "esteban-olvera"],
  redCuidados: ["paula-garrido", "marina-sola", "diego-marin"],
  patiosAbiertos: ["laura-ribas", "marco-villalba", "paula-garrido"],
  mercadosMoviles: ["marina-sola", "gabriela-costa", "santi-nomada"],
  bibliotecasItinerantes: ["laura-ribas", "lina-acevedo", "rita-hernandez"],
  saludMental: ["paula-garrido", "laura-ribas", "marina-sola"],
  bibliotecaEstacion: ["laura-ribas", "marco-villalba", "paula-garrido"],
  movilidadLocal: ["andres-gil", "esteban-olvera", "marina-sola"],
  feriasEditoriales: ["lina-acevedo", "rita-hernandez", "marco-villalba"],
  agriculturaUrbana: ["paula-garrido", "santi-nomada", "esteban-olvera"],
  rutasEscolares: ["andres-gil", "marina-sola", "diego-marin"],
  calorUrbano: ["joel-patino", "esteban-olvera", "gabriela-costa"],
  laboratoriosMoviles: ["joel-patino", "gabriela-costa", "esteban-olvera"],
  sensoresCiudadanos: ["esteban-olvera", "joel-patino", "paula-garrido"],
  datosAbiertos: ["ines-fiscal", "joel-patino", "esteban-olvera"],
  roboticaEscolar: ["joel-patino", "laura-ribas", "gabriela-costa"],
  teatroFabrica: ["lina-acevedo", "rita-hernandez", "marina-sola"],
  festivalCine: ["lina-acevedo", "rita-hernandez", "marco-villalba"],
  clubLectura: ["laura-ribas", "lina-acevedo", "rita-hernandez"],
  jamTerrazas: ["rita-hernandez", "lina-acevedo", "santi-nomada"],
  muralesMemoria: ["rita-hernandez", "paula-garrido", "marina-sola"],
  archivoBarrio: ["laura-ribas", "marco-villalba", "paula-garrido"],
  ligaFemenina: ["sergio-ruiz", "andres-gil", "santi-nomada"],
  ligaVecinal: ["sergio-ruiz", "andres-gil", "paula-garrido"],
  rutaCiclista: ["sergio-ruiz", "andres-gil", "paula-garrido"],
  canteraFemenina: ["sergio-ruiz", "rita-hernandez", "lina-acevedo"],
  horariosPabellones: ["sergio-ruiz", "paula-garrido", "marco-villalba"],
  ligaFantasy: ["sergio-ruiz", "joel-patino", "andres-gil"],
};

// Reordenamos las pestañas para que "Para ti" encabece la lectura y
// el resto de secciones sigan un criterio de amplitud informativa,
// pasando de los ámbitos globales a los especializados sin depender
// de desplazamientos horizontales. Eliminamos las secciones de
// Política, Economía, Local y Ciencia para quedarnos con el bloque
// principal solicitado por la redacción.
export const exploreTabs = [
  { id: "para-ti", label: "Para ti" },
  { id: "internacional", label: "Internacional" },
  { id: "nacional", label: "Nacional" },
  { id: "sociedad", label: "Sociedad" },
  { id: "cultura", label: "Cultura" },
  { id: "deportes", label: "Deportes" },
];

// Cada línea temporal agrupa los temas de la sección correspondiente y
// reemplaza los datos genéricos anteriores por relatos que encajan con
// las nuevas categorías editoriales.
export const exploreTimelines = {
  // La portada "Para ti" vive en su propia cronología para que el detalle pueda
  // localizar las tendencias originales al volver desde cualquier sección.
  "para-ti": {
    entries: [
      {
        id: "para-ti-spotlight",
        topic: "Resumen personalizado de la mañana",
        description:
          "Incluye la apertura del IBEX 35, la agenda institucional del día y la previsión meteorológica de la ciudad configurada.",
        activity: "18,3 mil menciones",
        voices: voiceGroups.cuotasFlexibles,
        media: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Periodista revisando titulares en una tableta junto a gráficos financieros impresos.",
      },
      {
        id: "para-ti-1",
        topic: "Alertas de movilidad prioritarias",
        description:
          "La DGT y los servicios municipales informan sobre cortes en la M-30, la A-2 y los accesos a Chamartín.",
        activity: "9,4 mil menciones",
        voices: voiceGroups.movilidadLocal,
      },
      {
        id: "para-ti-2",
        topic: "Seguimiento de vivienda",
        description:
          "El Ministerio de Transportes detalla el calendario de ayudas al alquiler para menores de 35 años y la ampliación del bono joven.",
        activity: "7,1 mil menciones",
        voices: voiceGroups.viviendaPlan,
      },
      {
        id: "para-ti-3",
        topic: "Cursos de periodismo móvil",
        description:
          "La Universidad Pública de Madrid abre matrícula para talleres de verificación digital y producción multimedia.",
        activity: "5,6 mil menciones",
        voices: voiceGroups.feriasEditoriales,
      },
      {
        id: "para-ti-4",
        topic: "Coberturas guardadas sobre energía",
        description:
          "Agencia Territorio y el Instituto Metropolitano publican análisis sobre autoconsumo y redes inteligentes.",
        activity: "8,2 mil menciones",
        voices: voiceGroups.energiaCompartida,
      },
      {
        id: "para-ti-5",
        topic: "Panel financiero personalizado",
        description:
          "El Banco de España y la CNMV difunden previsiones actualizadas sobre inflación y tipos de interés.",
        activity: "6,8 mil menciones",
        voices: voiceGroups.repartoBeneficios,
      },
    ],
  },
  internacional: {
    entries: [
      {
        id: "internacional-spotlight",
        topic: "Consejo Europeo aprueba plan de choque energético",
        description:
          "Los jefes de Estado pactan compras conjuntas de gas y una prórroga a los topes de precios industriales.",
        activity: "Cobertura minuto a minuto",
        voices: voiceGroups.europaEnergia,
        media: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Dirigentes europeos conversan en una sala de conferencias con banderas de la Unión Europea.",
      },
      {
        id: "internacional-1",
        topic: "G20 perfila acuerdo sobre impuesto digital",
        description:
          "Los ministros de Finanzas preparan un marco común para gravar a las grandes plataformas tecnológicas.",
        activity: "18,7 mil menciones",
        voices: voiceGroups.g20Economia,
      },
      {
        id: "internacional-2",
        topic: "Elecciones municipales en Lisboa",
        description:
          "La comisión electoral confirma una participación histórica y detalla el calendario de escrutinio.",
        activity: "16,4 mil actualizaciones",
        voices: voiceGroups.lisboaMunicipales,
        media: "https://images.unsplash.com/photo-1520952527973-8b3a62ad6f27?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Cabinas de votación instaladas en un pabellón deportivo de Lisboa.",
      },
      {
        id: "internacional-3",
        topic: "Programa de doble titulación en Quito",
        description:
          "El Ministerio de Educación ecuatoriano amplía las becas para escuelas bilingües en barrios periurbanos.",
        activity: "12,1 mil menciones",
        voices: voiceGroups.quitoEducacion,
      },
      {
        id: "internacional-4",
        topic: "Atenas refuerza la red de acogida",
        description:
          "La oficina del Alto Comisionado y el gobierno griego habilitan 1.200 plazas temporales para familias refugiadas.",
        activity: "9,8 mil menciones",
        voices: voiceGroups.atenasAcogida,
        media: "https://images.unsplash.com/photo-1460472178825-e5240623afd5?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personal humanitario distribuye documentación a familias en un centro de acogida en Atenas.",
      },
      {
        id: "internacional-5",
        topic: "Berlín expande los carriles de autobús rápido",
        description:
          "La autoridad BVG anuncia la licitación para 35 kilómetros de carriles exclusivos y estaciones inteligentes.",
        activity: "8,9 mil menciones",
        voices: voiceGroups.berlinTransporte,
        media: "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Pasajeros suben a un autobús articulado en una parada moderna de Berlín.",
      },
    ],
  },
  nacional: {
    entries: [
      {
        id: "nacional-spotlight",
        topic: "Protección Civil coordina la riada en Girona",
        description:
          "La Generalitat despliega 400 efectivos y drones de supervisión para monitorizar el desbordamiento del Ter.",
        activity: "Cobertura en directo",
        voices: voiceGroups.gironaEmergencia,
        media: "https://images.unsplash.com/photo-1582719478173-2cf4e7c2ed4c?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personal de emergencias revisa mapas meteorológicos frente a un puesto de mando avanzado.",
      },
      {
        id: "nacional-1",
        topic: "Plan estatal de vivienda joven",
        description:
          "El Consejo de Ministros aprueba 2.000 millones para avalar hipotecas y ampliar el bono alquiler joven.",
        activity: "23,2 mil menciones",
        voices: voiceGroups.viviendaPlan,
      },
      {
        id: "nacional-2",
        topic: "Temporal atlántico",
        description:
          "AEMET mantiene el aviso naranja en Galicia y Cantábrico por rachas superiores a 120 km/h.",
        activity: "17,5 mil menciones",
        voices: voiceGroups.temporalAtlantico,
      },
      {
        id: "nacional-3",
        topic: "Semana laboral de cuatro días",
        description:
          "Trabajo publica el balance preliminar de las 47 empresas adheridas al piloto y su impacto en productividad.",
        activity: "14,8 mil menciones",
        voices: voiceGroups.jornadaCuatroDias,
        media: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Equipo de oficina revisando informes en una mesa de trabajo compartida.",
      },
      {
        id: "nacional-4",
        topic: "Consultorios móviles de salud",
        description:
          "El Servicio Extremeño de Salud incorpora dos unidades móviles para cribados oncológicos en comarcas rurales.",
        activity: "10,6 mil menciones",
        voices: voiceGroups.saludMovil,
        media: "https://images.unsplash.com/photo-1600959907703-125ba1374a12?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personal médico revisa equipamiento en el interior de una unidad móvil sanitaria.",
      },
      {
        id: "nacional-5",
        topic: "Peajes urbanos en Madrid",
        description:
          "El Ayuntamiento somete a información pública la propuesta de área de bajas emisiones en el centro.",
        activity: "9,9 mil menciones",
        voices: voiceGroups.peajesUrbanos,
      },
    ],
  },
  sociedad: {
    entries: [
      {
        id: "sociedad-spotlight",
        topic: "Plan nacional de cuidados de larga duración",
        description:
          "Inclusión anuncia refuerzos de personal y una nueva plataforma de seguimiento para dependientes.",
        activity: "22,1 mil menciones",
        voices: voiceGroups.redCuidados,
        media: "https://images.unsplash.com/photo-1526662092594-e98c1e356d6a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personal sanitario acompaña a una persona mayor en un centro de día.",
      },
      {
        id: "sociedad-1",
        topic: "Escuelas abren patios en horario ampliado",
        description:
          "Educación firma convenios con ayuntamientos para garantizar espacios seguros tras las clases.",
        activity: "17,2 mil menciones",
        voices: voiceGroups.patiosAbiertos,
      },
      {
        id: "sociedad-2",
        topic: "Mercados itinerantes de alimentación",
        description:
          "El Ministerio de Agricultura impulsa ferias móviles con productos de proximidad en capitales provinciales.",
        activity: "14,9 mil menciones",
        voices: voiceGroups.mercadosMoviles,
      },
      {
        id: "sociedad-3",
        topic: "Bibliotecas móviles regionales",
        description:
          "Las diputaciones presentan rutas de bibliobuses con más de 50.000 volúmenes disponibles.",
        activity: "11,4 mil menciones",
        voices: voiceGroups.bibliotecasItinerantes,
        media: "https://images.unsplash.com/photo-1502139214982-d0ad755818d8?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Bibliotecarias organizando libros en una feria literaria al aire libre.",
      },
      {
        id: "sociedad-4",
        topic: "Salud mental en primera línea",
        description:
          "Sanidad lanza una campaña para reforzar la atención psicológica en atención primaria.",
        activity: "9,3 mil menciones",
        voices: voiceGroups.saludMental,
      },
    ],
  },
  cultura: {
    entries: [
      {
        id: "cultura-spotlight",
        topic: "Teatro recupera la antigua fábrica",
        description:
          "El Institut del Teatre inaugura un escenario permanente en el recinto modernista de Can Batlló.",
        activity: "4,2 mil menciones",
        voices: voiceGroups.teatroFabrica,
        media: "https://images.unsplash.com/photo-1529158062015-cad636e69505?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Elenco teatral saludando al público en una nave industrial rehabilitada.",
      },
      {
        id: "cultura-1",
        topic: "Festival de cine independiente",
        description:
          "El certamen Atlántida Film Fest anuncia su selección oficial con 60 estrenos internacionales.",
        activity: "16,5 mil menciones",
        voices: voiceGroups.festivalCine,
      },
      {
        id: "cultura-2",
        topic: "Club de lectura virtual",
        description:
          "La Red de Bibliotecas Públicas programa encuentros mensuales sobre narrativa latinoamericana.",
        activity: "13,4 mil menciones",
        voices: voiceGroups.clubLectura,
        media: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas conectadas a una videollamada mientras leen en casa.",
      },
      {
        id: "cultura-3",
        topic: "Ciclos de música al aire libre",
        description:
          "El Ayuntamiento de Valencia programa conciertos acústicos en terrazas emblemáticas.",
        activity: "11,1 mil menciones",
        voices: voiceGroups.jamTerrazas,
      },
      {
        id: "cultura-4",
        topic: "Murales de memoria democrática",
        description:
          "Málaga amplía su ruta oficial de arte urbano con diez obras que homenajean a periodistas históricos.",
        activity: "8,9 mil menciones",
        voices: voiceGroups.muralesMemoria,
      },
      {
        id: "cultura-5",
        topic: "Archivo audiovisual de barrio",
        description:
          "Sevilla digitaliza testimonios vecinales y los integra en su hemeroteca municipal.",
        activity: "6,8 mil menciones",
        voices: voiceGroups.archivoBarrio,
        media: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Documentalistas revisando material fotográfico en una sala de archivo.",
      },
    ],
  },
  deportes: {
    entries: [
      {
        id: "deportes-spotlight",
        topic: "Liga femenina de fútbol sala",
        description:
          "La Federación retransmite íntegramente la final entre Burela y Futsi con señal HD y estadísticas en directo.",
        activity: "Cobertura nacional",
        voices: voiceGroups.ligaFemenina,
        media: "https://images.unsplash.com/photo-1517927033932-b3d18e61fb3a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Equipo femenino celebrando un gol frente a su afición.",
      },
      {
        id: "deportes-1",
        topic: "Final de liga metropolitana",
        description:
          "El Atlético La Latina conquista el título con un 3-2 frente al Chamberí SC.",
        activity: "26,8 mil menciones",
        voices: voiceGroups.ligaVecinal,
      },
      {
        id: "deportes-2",
        topic: "Ruta ciclista solidaria",
        description:
          "Más de 2.000 ciclistas completan el reto Zaragoza-Pirineos para recaudar fondos contra el cáncer infantil.",
        activity: "18,1 mil menciones",
        voices: voiceGroups.rutaCiclista,
        media: "https://images.unsplash.com/photo-1525104885119-8806dd94ad58?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Pelotón de ciclistas avanzando por una carretera de montaña.",
      },
      {
        id: "deportes-3",
        topic: "Cantera femenina",
        description:
          "El Club Miraflores asciende a División de Honor juvenil tras una temporada invicta.",
        activity: "14,6 mil menciones",
        voices: voiceGroups.canteraFemenina,
        media: "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Jugadoras juveniles reunidas en torno a su entrenadora.",
      },
      {
        id: "deportes-4",
        topic: "Horarios de pabellones",
        description:
          "La Comunidad de Madrid amplía el uso nocturno para clubes escolares y ligas municipales.",
        activity: "9,8 mil menciones",
        voices: voiceGroups.horariosPabellones,
      },
      {
        id: "deportes-5",
        topic: "Liga fantasy profesional",
        description:
          "Los usuarios de la LNFS comparten estadísticas colaborativas y proyecciones jornada a jornada.",
        activity: "8,2 mil menciones",
        voices: voiceGroups.ligaFantasy,
      },
    ],
  },
};

export const communityVoices = [
  {
    id: "voice-1",
    name: "María Ruiz",
    handle: "@MariaCuenta",
    bio: "Periodista especializada en mercados municipales de Sevilla.",
    accent: "linear-gradient(135deg, #2563eb, #2563eb)", // Azul corporativo unificado
  },
  {
    id: "voice-2",
    name: "Raúl Pacheco",
    handle: "@ReporteroKM0",
    bio: "Técnico de emergencias que analiza operativos de protección civil.",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  {
    id: "voice-3",
    name: "Sandra Delgado",
    handle: "@NotasDeTeatro",
    bio: "Crítica de artes escénicas y programadora independiente.",
    accent: "linear-gradient(135deg, #a855f7, #2563eb)", // Azul corporativo unificado
  },
  {
    id: "voice-4",
    name: "Óscar Benítez",
    handle: "@HuertoEnAzotea",
    bio: "Consultor en agricultura urbana y eficiencia hídrica.",
    accent: "linear-gradient(135deg, #22c55e, #14b8a6)",
  },
];

export const livePanels = [
  {
    id: "live-1",
    title: "Mesa técnica sobre transporte público",
    meta: "Hoy · 20:00",
  },
  {
    id: "live-2",
    title: "Foro virtual de comunidades energéticas",
    meta: "Mañana · 18:30",
  },
  {
    id: "live-3",
    title: "Seguimiento meteorológico del temporal en Girona",
    meta: "En directo",
  },
];

/**
 * Obtiene las primeras tendencias de la sección "Para ti" para reutilizarlas
 * en los paneles laterales compactos.
 */
export function getExploreParaTiTopTrends(limit = 3) {
  const paraTiEntries = exploreTimelines["para-ti"]?.entries ?? [];

  return paraTiEntries.slice(0, limit).map((trend) => ({
    id: trend.id,
    topic: trend.topic,
    meta: trend.activity ?? trend.description ?? "",
  }));
}
