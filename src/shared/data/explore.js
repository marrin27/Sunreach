export const exploreVoiceProfiles = {
  "marina-sola": {
    name: "Marina Solà",
    role: "Corresponsal en Diario Horizonte",
    accent: "linear-gradient(135deg, #2563eb, #38bdf8)",
  },
  "diego-marin": {
    name: "Diego Marín",
    role: "Editor en Radio Urbana",
    accent: "linear-gradient(135deg, #f97316, #fb7185)",
  },
  "laura-ribas": {
    name: "Laura Ribas",
    role: "Coordinadora cultural en Cadena Mediterránea",
    accent: "linear-gradient(135deg, #9333ea, #6366f1)",
  },
  "andres-gil": {
    name: "Andrés Gil",
    role: "Analista de movilidad en el Instituto Metropolitano",
    accent: "linear-gradient(135deg, #0ea5e9, #22d3ee)",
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
    accent: "linear-gradient(135deg, #a855f7, #38bdf8)",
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
    accent: "linear-gradient(135deg, #2563eb, #6366f1)",
  },
  "paula-garrido": {
    name: "Paula Garrido",
    role: "Directora de proyectos en Fundación Horizonte",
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
// de desplazamientos horizontales.
export const exploreTabs = [
  { id: "para-ti", label: "Para ti" },
  { id: "internacional", label: "Internacional" },
  { id: "nacional", label: "Nacional" },
  { id: "politica", label: "Política" },
  { id: "economia", label: "Economía" },
  { id: "sociedad", label: "Sociedad" },
  { id: "local", label: "Local" },
  { id: "ciencia", label: "Ciencia" },
  { id: "cultura", label: "Cultura" },
  { id: "deportes", label: "Deportes" },
];

// Cada línea temporal agrupa los temas de la sección correspondiente y
// reemplaza los datos genéricos anteriores por relatos que encajan con
// las nuevas categorías editoriales.
export const exploreTimelines = {
  internacional: {
    entries: [
      {
        id: "para-ti-spotlight",
        topic: "Resumen personalizado de la mañana",
        description:
          "Incluye la apertura del IBEX 35, la agenda institucional del día y la previsión meteorológica de la ciudad configurada.",
        activity: "Actualizado hace 5 minutos",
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
        activity: "4 avisos activos",
        voices: voiceGroups.movilidadLocal,
      },
      {
        id: "para-ti-2",
        topic: "Seguimiento de vivienda",
        description:
          "El Ministerio de Transportes detalla el calendario de ayudas al alquiler para menores de 35 años y la ampliación del bono joven.",
        activity: "Dos boletines recientes",
        voices: voiceGroups.viviendaPlan,
      },
      {
        id: "para-ti-3",
        topic: "Cursos de periodismo móvil",
        description:
          "La Universidad Pública de Madrid abre matrícula para talleres de verificación digital y producción multimedia.",
        activity: "Inscripción abierta",
        voices: voiceGroups.feriasEditoriales,
      },
      {
        id: "para-ti-4",
        topic: "Coberturas guardadas sobre energía",
        description:
          "Agencia Territorio y el Instituto Metropolitano publican análisis sobre autoconsumo y redes inteligentes.",
        activity: "6 artículos nuevos",
        voices: voiceGroups.energiaCompartida,
      },
      {
        id: "para-ti-5",
        topic: "Panel financiero personalizado",
        description:
          "El Banco de España y la CNMV difunden previsiones actualizadas sobre inflación y tipos de interés.",
        activity: "Informe semanal disponible",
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
  politica: {
    entries: [
      {
        id: "politica-spotlight",
        topic: "Debate del pacto climático en el Congreso",
        description:
          "La comisión mixta de Transición Ecológica revisa los objetivos de reducción del 55% para 2030.",
        activity: "Cobertura minuto a minuto",
        voices: voiceGroups.pactoClimatico,
        media: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Representantes parlamentarios conversan en el hemiciclo.",
      },
      {
        id: "politica-1",
        topic: "Negociación de presupuestos",
        description:
          "Hacienda retoma las reuniones bilaterales con los grupos para cerrar el techo de gasto.",
        activity: "18,4 mil menciones",
        voices: voiceGroups.negociacionPresupuestos,
      },
      {
        id: "politica-2",
        topic: "Reforma de financiación autonómica",
        description:
          "Las comunidades presentan alegaciones al borrador del nuevo sistema de reparto tributario.",
        activity: "15,1 mil menciones",
        voices: voiceGroups.financiacionAutonomica,
      },
      {
        id: "politica-3",
        topic: "Agenda de movilidad sostenible",
        description:
          "Transportes y las patronales de movilidad eléctrica acuerdan un plan de inversión de 620 millones.",
        activity: "12,7 mil menciones",
        voices: voiceGroups.movilidadCongreso,
        media: "https://images.unsplash.com/photo-1530533718754-001d2668365a?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Representantes gubernamentales muestran planos de movilidad frente a periodistas.",
      },
      {
        id: "politica-4",
        topic: "Pacto por la transparencia municipal",
        description:
          "La FEMP impulsa una ordenanza tipo que obliga a publicar agendas y contratos menores.",
        activity: "9,6 mil menciones",
        voices: voiceGroups.transparenciaMunicipal,
      },
    ],
  },
  economia: {
    entries: [
      {
        id: "economia-spotlight",
        topic: "Industria textil anuncia bonos sostenibles",
        description:
          "Un consorcio de empresas catalanas emite deuda verde para financiar plantas de reciclaje de fibras.",
        activity: "8,5 mil menciones",
        voices: voiceGroups.industriaTextil,
        media: "https://images.unsplash.com/photo-1530023367847-a683933f4177?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Equipo de producción textil trabajando con maquinaria industrial.",
      },
      {
        id: "economia-1",
        topic: "Monedas locales cumplen diez años",
        description:
          "Sevilla celebra el aniversario de la moneda Giralda con un balance de uso en comercios adheridos.",
        activity: "15,4 mil menciones",
        voices: voiceGroups.monedasLocales,
        media: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Clientes comprando en un mercado municipal con puestos de productos frescos.",
      },
      {
        id: "economia-2",
        topic: "Reparto de beneficios en pymes",
        description:
          "Cámaras de comercio detallan los modelos de dividendos compartidos entre empleados.",
        activity: "13,1 mil menciones",
        voices: voiceGroups.repartoBeneficios,
      },
      {
        id: "economia-3",
        topic: "Comunidades energéticas",
        description:
          "Cooperativas agrarias presentan resultados de sus plantas fotovoltaicas de autoconsumo.",
        activity: "11,3 mil menciones",
        voices: voiceGroups.energiaCompartida,
        media: "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Paneles solares instalados sobre tejados residenciales iluminados por el sol.",
      },
      {
        id: "economia-4",
        topic: "Cuotas flexibles para autónomos",
        description:
          "La Seguridad Social publica la tabla definitiva de cotizaciones por ingresos reales.",
        activity: "8,7 mil menciones",
        voices: voiceGroups.cuotasFlexibles,
      },
      {
        id: "economia-5",
        topic: "Bonos verdes educativos",
        description:
          "Comunidades autónomas financian cubiertas solares en colegios mediante bonos sostenibles.",
        activity: "7,9 mil menciones",
        voices: voiceGroups.bonosVerdes,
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
  local: {
    entries: [
      {
        id: "local-spotlight",
        topic: "La estación de Santa Bárbara reabre como biblioteca",
        description:
          "El Ayuntamiento inaugura el centro documental tras invertir 1,2 millones en rehabilitación.",
        activity: "28,4 mil menciones",
        voices: voiceGroups.bibliotecaEstacion,
        media: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Equipo bibliotecario colocando libros en una antigua estación ferroviaria restaurada.",
      },
      {
        id: "local-1",
        topic: "Plan de plazas sin coches",
        description:
          "Madrid anuncia 12 nuevas zonas peatonales con prioridad para transporte público y bicicletas.",
        activity: "19,7 mil menciones",
        voices: voiceGroups.movilidadLocal,
        media: "https://images.unsplash.com/photo-1529429617124-aee212917fde?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Personas caminando y usando bicicleta en una calle peatonal con vegetación.",
      },
      {
        id: "local-2",
        topic: "Feria editorial independiente",
        description:
          "Barcelona registra récord de ventas en la feria de autoedición celebrada en el Born.",
        activity: "9,1 mil menciones",
        voices: voiceGroups.feriasEditoriales,
        media: "https://images.unsplash.com/photo-1502139214982-d0ad755818d8?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Autores y editoriales exhiben publicaciones en una feria literaria.",
      },
      {
        id: "local-3",
        topic: "Huertos en azoteas",
        description:
          "Valencia habilita ayudas para instalaciones de agricultura urbana en edificios residenciales.",
        activity: "7,4 mil menciones",
        voices: voiceGroups.agriculturaUrbana,
        media: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Hortalizas creciendo en bancales sobre la azotea de un edificio.",
      },
      {
        id: "local-4",
        topic: "Rutas escolares seguras",
        description:
          "Zaragoza amplía a 18 los itinerarios acompañados para alumnado de primaria.",
        activity: "5,8 mil menciones",
        voices: voiceGroups.rutasEscolares,
      },
    ],
  },
  ciencia: {
    entries: [
      {
        id: "ciencia-spotlight",
        topic: "Investigadores mapean islas de calor",
        description:
          "Universidades y el Ayuntamiento de Madrid publican un modelo 3D con sensores térmicos en 80 barrios.",
        activity: "12,3 mil menciones",
        voices: voiceGroups.calorUrbano,
        media: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=400&q=80",
        mediaAlt:
          "Investigadores revisando mapas de calor en pantallas grandes.",
      },
      {
        id: "ciencia-1",
        topic: "Laboratorios móviles universitarios",
        description:
          "La Universidad de Granada estrena unidades itinerantes para divulgar energías renovables en institutos.",
        activity: "10,2 mil menciones",
        voices: voiceGroups.laboratoriosMoviles,
      },
      {
        id: "ciencia-2",
        topic: "Sensores de calidad del aire",
        description:
          "El CSIC despliega estaciones de medición en avenidas con alto tráfico para analizar óxidos de nitrógeno.",
        activity: "8,6 mil menciones",
        voices: voiceGroups.sensoresCiudadanos,
      },
      {
        id: "ciencia-3",
        topic: "Talleres de datos abiertos",
        description:
          "El Ministerio de Ciencia enseña a reutilizar datasets públicos para proyectos de investigación aplicada.",
        activity: "7,9 mil menciones",
        voices: voiceGroups.datosAbiertos,
      },
      {
        id: "ciencia-4",
        topic: "Clubes escolares de robótica",
        description:
          "Educación lanza kits de aprendizaje basados en placas programables y materiales reciclados.",
        activity: "6,5 mil menciones",
        voices: voiceGroups.roboticaEscolar,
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
    accent: "linear-gradient(135deg, #2563eb, #60a5fa)",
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
    accent: "linear-gradient(135deg, #a855f7, #6366f1)",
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
