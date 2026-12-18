// Contenido editorial original de La República del Fútbol.
// Artículos evergreen de cultura e historia del fútbol español: sin resultados,
// clasificaciones ni cifras de actualidad. Solo hechos históricos ampliamente
// conocidos, formulados con prudencia.

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface Category {
  slug: string;
  label: string;
  description: string;
}

// Taxonomía editorial. Para añadir una categoría nueva basta con añadirla
// aquí y asignarla a un artículo: la navegación, las rutas
// /articulos/categoria/[slug] y el sitemap se generan solos. Solo se
// muestran las categorías que tienen al menos un artículo.
export const categories: Category[] = [
  { slug: "primera-division", label: "Primera División", description: "La élite del fútbol español: análisis, contexto y cultura de la máxima categoría." },
  { slug: "segunda-division", label: "Segunda División", description: "La categoría de plata: igualdad, playoff de ascenso y clubes con identidad propia." },
  { slug: "aficiones", label: "Aficiones", description: "Derbis, desplazamientos y la cultura de grada que sostiene al fútbol español." },
  { slug: "arbitraje", label: "Arbitraje", description: "VAR, polémica y las decisiones que siguen discutiéndose el lunes." },
  { slug: "economia", label: "Economía", description: "Presupuestos, derechos de televisión y la supervivencia de los clubes modestos." },
  { slug: "cantera", label: "Cantera", description: "Formación de futbolistas y la fábrica de identidad del fútbol español." },
  { slug: "historia", label: "Historia", description: "Estadios, memoria y patrimonio del fútbol español." },
];

export interface Article {
  slug: string;
  title: string;
  description: string;
  category: string; // slug de categories
  tags: string[];
  sectionHref: string;
  sectionLabel: string;
  publishedAt: string; // ISO
  /**
   * Acceso anticipado Ciudadano de Oro (rotación editorial de enero):
   * visibleDesde = cuándo lo ven los premium; premiumHasta = cuándo pasa a
   * ser público para todo el mundo (12 h después). Sin estos campos, el
   * artículo es público como siempre: los actuales no se esconden.
   */
  visibleDesde?: string; // ISO
  premiumHasta?: string; // ISO
  intro: string;
  sections: ArticleSection[];
}

export const ARTICLE_AUTHOR = "La Redacción de La República del Fútbol";
export const ARTICLE_DATE_LABEL = "17 de diciembre de 2026";

const allArticles: Article[] = [
  {
    slug: "segunda-division-la-liga-mas-igualada",
    title: "Segunda División: por qué es la liga más igualada del fútbol español",
    description:
      "Veintidós equipos, presupuestos parejos y un playoff que lo cambia todo: las razones estructurales que hacen de Segunda División la competición más imprevisible de España.",
    category: "segunda-division",
    tags: ["ascenso", "playoff", "igualdad"],
    sectionHref: "/parlamento",
    sectionLabel: "Parlamento",
    publishedAt: "2026-12-17",
    intro:
      "Hay una frase que se repite cada temporada en las gradas de Segunda División: aquí puede ganar cualquiera a cualquiera. No es un tópico vacío ni un consuelo de aficionado. La categoría de plata del fútbol español está diseñada, casi por accidente, para producir igualdad: muchos equipos, recursos parecidos, un calendario larguísimo y un sistema de ascenso que mantiene vivas a media tabla hasta la última jornada. Entender por qué Segunda es tan igualada es entender una de las competiciones más fascinantes de Europa, aunque rara vez ocupe los titulares.",
    sections: [
      {
        heading: "Veintidós equipos y cuarenta y dos jornadas de desgaste",
        paragraphs: [
          "Segunda División reúne a veintidós equipos que se enfrentan todos contra todos a ida y vuelta: cuarenta y dos jornadas, más que en Primera. Ese formato tan largo tiene un efecto nivelador. Las rachas, buenas y malas, se diluyen; las lesiones, las sanciones y los baches de forma acaban visitando a todo el mundo. Un equipo puede encadenar varias victorias y seguir a un suspiro del descenso, y otro puede pasarse semanas sin ganar y continuar mirando de reojo al playoff. La clasificación, durante buena parte del año, es una fotografía borrosa donde casi todos aparecen en el mismo encuadre.",
          "Además, el calendario castiga especialmente a las plantillas cortas. Con partidos entre semana en varios tramos del curso y desplazamientos por toda la geografía peninsular e insular, la profundidad de banquillo marca diferencias, pero no tantas como para romper la igualdad: ningún club de la categoría puede permitirse dos onces de garantías, como sí ocurre en la élite europea.",
        ],
      },
      {
        heading: "Presupuestos parejos y un límite salarial que aprieta",
        paragraphs: [
          "En Primera División conviven clubes con presupuestos que multiplican por mucho los de sus rivales. En Segunda, la horquilla es bastante más estrecha. Los ingresos televisivos, mucho menores que en la máxima categoría, se reparten con criterios que reducen las distancias, y el control económico de LaLiga impone límites de coste de plantilla vinculados a los ingresos de cada club. El resultado es que casi nadie puede fichar por encima de sus posibilidades durante mucho tiempo, y los errores de planificación se pagan con temporadas enteras de sufrimiento.",
          "Esa paridad económica se traslada al césped. La mayoría de las plantillas se construyen con jugadores cedidos, futbolistas libres con experiencia en la categoría y canteranos. La diferencia entre el mejor y el peor once inicial de la liga es, semana a semana, sorprendentemente pequeña. Por eso los partidos se deciden tantas veces por detalles: un balón parado, un error en la salida, un delantero que atraviesa su mejor mes del año.",
        ],
      },
      {
        heading: "El playoff: esperanza para media liga",
        paragraphs: [
          "El sistema de ascenso es el otro gran motor de la igualdad. Ascienden directamente los dos primeros clasificados, y las cuatro plazas siguientes disputan un playoff por el tercer billete a Primera. Ese diseño mantiene con opciones reales a un número enorme de equipos durante casi toda la temporada. En primavera, es habitual que entre el sexto y el decimoquinto clasificado haya apenas un puñado de puntos, de modo que cada jornada reordena la zona noble y la zona de nadie apenas existe.",
          "El playoff también introduce una tensión particular: no basta con ser regular, hay que llegar en forma al momento decisivo. Equipos que han sido sólidos todo el año pueden quedarse fuera en dos malos partidos, y conjuntos que entraron en la eliminatoria por la puerta de atrás han acabado ascendiendo. Esa incertidumbre, que en el Parlamento de la República siempre genera debate, es parte esencial del encanto de la categoría.",
        ],
      },
      {
        heading: "Estadios llenos y una identidad propia",
        paragraphs: [
          "Durante años, Segunda fue considerada una categoría de paso, casi un castigo. Hoy es un producto con identidad propia: estadios históricos, aficiones que llenan gradas sin necesidad de estrellas mediáticas y ciudades enteras volcadas con su equipo. El descenso de clubes con mucha tradición ha elevado el nivel competitivo y también el ambiente: no es raro ver campos de Segunda con mejor atmósfera que algunos de Primera.",
          "Esa mezcla de igualdad deportiva y pasión popular explica que cada vez más aficionados sigan la categoría aunque su equipo juegue en Primera. Segunda no promete glamour; promete algo más escaso en el fútbol moderno: incertidumbre real hasta el final. Y en una república donde manda la afición, eso vale oro.",
        ],
      },
    ],
  },
  {
    slug: "la-cultura-del-derbi-en-espana",
    title: "La cultura del derbi: cuando una ciudad se parte en dos",
    description:
      "Sevilla, Madrid, Barcelona, Valencia, el País Vasco o Galicia: el derbi como ritual urbano, identidad y memoria colectiva del fútbol español.",
    category: "aficiones",
    tags: ["derbi", "rivalidad", "cultura de grada"],
    sectionHref: "/guerra-de-aficiones",
    sectionLabel: "Guerra de Aficiones",
    publishedAt: "2026-12-17",
    intro:
      "Durante noventa minutos, una ciudad deja de ser una. Las familias se dividen en la mesa, los bares se tiñen de un color y el lunes en la oficina tiene un vencedor moral. El derbi es el partido más antiguo del fútbol español y también el más cargado de significado: no se juega solo por tres puntos, se juega por el relato que cada afición hace de sí misma. Comprender la cultura del derbi es comprender cómo el fútbol se convirtió en España en una forma de identidad urbana.",
    sections: [
      {
        heading: "Rivalidades que nacieron con los clubes",
        paragraphs: [
          "Muchos derbis españoles son tan viejos como los propios clubes. A principios del siglo XX, las ciudades crecían y el fútbol se organizaba por barrios, por oficios o por sensibilidades sociales. En Sevilla, la rivalidad entre Sevilla FC y Real Betis hunde sus raíces en aquellos primeros años y sigue siendo, probablemente, el derbi con mayor carga emocional del país: dos aficiones enormes, dos estadios a escasa distancia y una ciudad que respira fútbol los doce meses del año.",
          "En Madrid, el duelo entre Real Madrid y Atlético de Madrid creció con la capital: el club de los títulos frente al club que hizo de la resistencia su seña de identidad. En Barcelona, el derbi entre el FC Barcelona y el RCD Espanyol ha vivido siempre a la sombra del clásico, pero conserva una rivalidad centenaria con su propio código. Y en el País Vasco, el Athletic Club y la Real Sociedad protagonizan un derbi peculiar, de rivalidad intensa pero con una convivencia entre aficiones que suele citarse como ejemplo.",
        ],
      },
      {
        heading: "El derbi como espejo de la ciudad",
        paragraphs: [
          "Cada derbi cuenta algo de su ciudad. El valenciano entre Valencia CF y Levante UD habla de un club histórico y de un vecino que creció a su sombra en el barrio de Orriols. El gallego entre Deportivo de La Coruña y Celta de Vigo trasciende lo urbano y se convierte en duelo entre dos ciudades, A Coruña y Vigo, con personalidades muy distintas. En Asturias, el Sporting de Gijón y el Real Oviedo representan también a dos ciudades rivales en lo social y lo económico.",
          "Por eso el derbi duele de una manera distinta. Perder contra un equipo de otra región es una derrota deportiva; perder el derbi es convivir con la derrota en el trabajo, en el mercado y en el grupo de amigos. La burla del lunes forma parte del ritual, y también su reverso: la victoria en el derbi se saborea durante meses, aunque la temporada acabe siendo mediocre.",
        ],
      },
      {
        heading: "Rituales: la semana del derbi",
        paragraphs: [
          "La cultura del derbi tiene su liturgia. La semana previa se llena de declaraciones prudentes de los entrenadores y de memorias selectivas de los aficionados, que recuerdan goles de hace décadas como si fueran de ayer. Los medios locales dedican portadas enteras, las peñas organizan quedadas y el recibimiento al autobús del equipo se ha convertido en una tradición moderna que tiñe las calles de los colores de cada casa.",
          "Dentro del estadio, el derbi se reconoce por el ruido. Hay partidos en los que el ambiente es un actor más, y el derbi es el primero de ellos. Las gradas de animación despliegan sus mejores tifos, se cantan himnos con una intensidad especial y cada entrada, cada córner y cada protesta se vive como si decidiera un título. En la Guerra de Aficiones de la República lo sabemos bien: hay hinchadas que se miden precisamente en estos días.",
        ],
      },
      {
        heading: "Rivalidad sí, pero con códigos",
        paragraphs: [
          "La historia del fútbol español también enseña que el derbi necesita códigos para seguir siendo una fiesta. Las rivalidades más sanas son las que entienden que el rival es imprescindible: sin el otro, el propio relato pierde sentido. Muchas aficiones lo han comprendido y defienden la convivencia en las gradas, el respeto a los símbolos ajenos y la burla ingeniosa frente al insulto.",
          "El derbi seguirá partiendo ciudades en dos mientras exista fútbol. Es, en el fondo, una celebración de la diferencia: dos maneras de entender el mismo barrio, la misma ciudad y el mismo deporte. Y quizá por eso, cuando rueda el balón, hasta quien no sigue la liga se detiene a mirar.",
        ],
      },
    ],
  },
  {
    slug: "el-var-y-la-polemica-arbitral",
    title: "El VAR y la polémica arbitral: justicia, tecnología y emoción",
    description:
      "Desde su llegada a España, el videoarbitraje ha cambiado el fútbol y también la discusión: qué ha mejorado, qué sigue generando debate y por qué la polémica no desaparece.",
    category: "arbitraje",
    tags: ["VAR", "polémica", "árbitros"],
    sectionHref: "/tribunal-supremo",
    sectionLabel: "Tribunal Supremo",
    publishedAt: "2026-12-17",
    intro:
      "Pocas innovaciones han transformado tanto el fútbol español en tan poco tiempo como el VAR. El videoarbitraje llegó a LaLiga a finales de la pasada década con una promesa sencilla: corregir los errores claros y evidentes que decidían partidos y alimentaban agravios históricos. Años después, la tecnología forma parte del paisaje, pero la polémica no ha desaparecido; ha cambiado de forma. Hoy se discute menos si hubo contacto y más quién decide, con qué criterio y en cuánto tiempo.",
    sections: [
      {
        heading: "Qué vino a resolver el videoarbitraje",
        paragraphs: [
          "Antes del VAR, el fútbol convivía con injusticias que quedaban grabadas en la memoria colectiva: goles fantasma, penaltis inexistentes, fueras de juego mal señalados que decidían títulos y descensos. El árbitro decidía en décimas de segundo, desde un ángulo imperfecto, y la repetición televisiva se encargaba de señalar el error ante millones de personas. Esa asimetría —el espectador sabía más que el juez— era cada vez más difícil de sostener en un deporte profesionalizado y televisado al detalle.",
          "El protocolo del VAR se diseñó con una idea prudente: intervenir solo en cuatro supuestos —gol, penalti, tarjeta roja directa y confusión de identidad— y solo cuando el error fuera claro y manifiesto. La filosofía original no era rearbitrar el partido, sino evitar el escándalo. Buena parte de los debates actuales nacen de la distancia entre esa filosofía y la práctica: cada temporada se discute si el listón de intervención es demasiado alto, demasiado bajo o, sencillamente, irregular.",
        ],
      },
      {
        heading: "Las manos, el fuera de juego y la zona gris",
        paragraphs: [
          "Si hay un terreno donde el VAR ha multiplicado la discusión es el de las manos dentro del área. La norma ha intentado objetivar un gesto que tiene mucho de interpretación: posición del brazo, distancia del remate, movimiento hacia el balón. La cámara lenta, además, engaña: una acción que a velocidad real parece involuntaria puede parecer deliberada fotograma a fotograma. El resultado es una zona gris donde dos jugadas parecidas reciben decisiones distintas y la afición percibe arbitrariedad.",
          "Algo parecido ocurre con el fuera de juego milimétrico. La tecnología de líneas permite medir posiciones con una precisión que el ojo humano no tiene, pero el fútbol se pregunta si un gol debe anularse por unos centímetros que nadie celebró ni protestó en directo. La llegada de sistemas semiautomáticos en las grandes competiciones ha acelerado el proceso, aunque el debate de fondo —cuánta precisión quiere el fútbol— sigue abierto en cada tertulia y en cada sesión de nuestro Tribunal Supremo.",
        ],
      },
      {
        heading: "El coste emocional: celebrar con el freno puesto",
        paragraphs: [
          "El precio más comentado del VAR no es técnico, es emocional. El gol, el momento supremo del fútbol, se celebra ahora con una mirada de reojo al árbitro y a la pantalla. Los jugadores han aprendido a esperar, las gradas contienen el grito y la explosión de alegría a veces llega con retraso, cuando la revisión confirma lo que todos vieron. Para muchos aficionados, ese peaje es aceptable si a cambio hay justicia; para otros, se ha roto algo esencial del juego.",
          "Los tiempos de revisión agravan la sensación. Cuando una jugada tarda varios minutos en resolverse, el partido se enfría, el estadio se impacienta y la decisión final, sea cual sea, llega envuelta en sospecha. Por eso una de las demandas más repetidas es la transparencia: que se escuchen las conversaciones entre árbitro y sala VOR, como ya ocurre en otros deportes, para que la afición entienda el razonamiento aunque no lo comparta.",
        ],
      },
      {
        heading: "La polémica no muere, se transforma",
        paragraphs: [
          "Quizá la lección de estos años es que la polémica arbitral no era un problema de información, sino de interpretación. El VAR ha reducido los errores groseros —eso apenas se discute—, pero el fútbol sigue lleno de jugadas fronterizas donde la norma admite lecturas. Mientras exista interpretación, existirá debate, y mientras exista debate, habrá tertulias, portadas y tribunales populares como el de esta República.",
          "El reto para los próximos años es afinar el equilibrio: intervenir menos pero mejor, explicar más y tardar menos. La tecnología seguirá avanzando; la discusión, probablemente, también. Y no pasa nada: discutir de árbitros es, desde hace un siglo, una de las formas que tiene la afición española de seguir jugando el partido cuando ya ha terminado.",
        ],
      },
    ],
  },
  {
    slug: "la-economia-de-los-clubes-modestos",
    title: "La economía de los clubes modestos: sobrevivir sin perder el alma",
    description:
      "Derechos de televisión, cantera, socios y control económico: así se sostienen los clubes pequeños del fútbol español en la era de los presupuestos gigantes.",
    category: "economia",
    tags: ["clubes modestos", "televisión", "control económico"],
    sectionHref: "/bolsa-del-futbol",
    sectionLabel: "Bolsa del Fútbol",
    publishedAt: "2026-12-17",
    intro:
      "En la Bolsa del Fútbol de la República cada equipo cotiza en un índice de juego calculado con datos reales, pero la economía de los clubes modestos es un asunto muy serio. Lejos de los presupuestos astronómicos de la élite europea, decenas de clubes españoles viven cada temporada un ejercicio de equilibrio: pagar nóminas, mantener instalaciones, competir con dignidad y no hipotecar el futuro. Su supervivencia explica buena parte de la salud del fútbol español, porque son ellos quienes sostienen la pirámide sobre la que se apoyan Primera y Segunda.",
    sections: [
      {
        heading: "De dónde sale el dinero",
        paragraphs: [
          "Los ingresos de un club modesto proceden de tres fuentes principales. La primera, y normalmente la mayor en el fútbol profesional, son los derechos audiovisuales, cuyo reparto centralizado garantiza una base común a todos los equipos de Primera y Segunda. La segunda es la masa social: abonos, entradas y productos oficiales, una partida que en los clubes con arraigo local sigue siendo decisiva. La tercera es comercial: patrocinios, publicidad en el estadio y acuerdos con empresas del entorno, a menudo vinculadas a la identidad de la ciudad.",
          "A esas vías se suma una cuarta, irregular pero vital: la venta de jugadores. Para muchos clubes, formar o descubrir futbolistas y traspasarlos es la diferencia entre cerrar el ejercicio con superávit o con pérdidas. Esa dependencia convierte la cantera y la secretaría técnica en departamentos estratégicos, no en adornos.",
        ],
      },
      {
        heading: "El control económico como red de seguridad",
        paragraphs: [
          "El fútbol español vivió durante años por encima de sus posibilidades, con deudas acumuladas y clubes al borde de la desaparición. La implantación de mecanismos de control económico por parte de LaLiga —límites al coste de las plantillas en función de los ingresos, exigencia de presupuestos equilibrados— cambió las reglas del juego. Hoy un club no puede gastar en fichas mucho más de lo que ingresa, lo que protege su viabilidad aunque a veces frustre a su afición en el mercado de fichajes.",
          "Para los clubes modestos, ese marco tiene una doble cara. Por un lado, evita la competencia desleal del rival que se endeudaba sin freno. Por otro, consolida las distancias: quien más ingresa, más puede gastar, y ascender de categoría se convierte también en una escalera económica. El descenso, en cambio, es un precipicio que el sistema intenta amortiguar con ayudas decrecientes durante las primeras temporadas en la categoría inferior.",
        ],
      },
      {
        heading: "Socios, accionistas y modelos de propiedad",
        paragraphs: [
          "La mayoría de los clubes profesionales españoles son sociedades anónimas deportivas, una figura creada en los años noventa para ordenar las finanzas del sector. Sobreviven, sin embargo, unos pocos clubes propiedad de sus socios —entre ellos algunos de los más grandes y también históricos modestos—, un modelo que muchos aficionados defienden como garantía de identidad frente a la entrada de capital externo.",
          "En los últimos años han llegado también inversores extranjeros y fondos que adquieren clubes pequeños con la ambición de hacerlos crecer. El debate está servido: capital nuevo puede significar instalaciones modernas y proyectos ambiciosos, pero también decisiones tomadas lejos de la grada. La afición, que es quien permanece cuando cambian los dueños, reclama voz en el futuro de unas instituciones que considera patrimonio de su ciudad.",
        ],
      },
      {
        heading: "El valor que no sale en las cuentas",
        paragraphs: [
          "Un club modesto es mucho más que una empresa de espectáculos. Es un empleador local, un cliente de negocios de la zona, un imán turístico los días de partido y, sobre todo, un elemento de cohesión social: el lugar donde se encuentran generaciones enteras de una misma familia. Ese valor intangible explica que ayuntamientos y comunidades sigan apoyando a sus equipos y que la desaparición de un club histórico se viva como una pérdida colectiva.",
          "Sobrevivir sin perder el alma es, en definitiva, el gran partido de los clubes modestos. No se juega en noventa minutos ni se gana con un gol: se gana con cuentas ordenadas, cantera cuidada y una afición que siente el club como suyo. Cuando eso ocurre, el presupuesto deja de ser una condena y se convierte en lo que debería ser: una herramienta al servicio de una historia.",
        ],
      },
    ],
  },
  {
    slug: "las-aficiones-que-viajan",
    title: "Las aficiones que viajan: el fútbol también se juega en la carretera",
    description:
      "Desplazamientos masivos, gradas visitantes llenas y una cultura del viaje que define a las mejores hinchadas del fútbol español.",
    category: "aficiones",
    tags: ["desplazamientos", "peñas", "grada visitante"],
    sectionHref: "/guerra-de-aficiones",
    sectionLabel: "Guerra de Aficiones",
    publishedAt: "2026-12-17",
    intro:
      "Hay aficiones que se miden por cómo animan en casa y aficiones que se miden por cómo aparecen lejos de ella. En el fútbol español, viajar con tu equipo es una tradición con décadas de historia: autobuses de peñas que salen de madrugada, trenes llenos de bufandas, gradas visitantes que se agotan en horas. El desplazamiento es mucho más que un viaje; es una declaración de principios y, en nuestra Guerra de Aficiones, uno de los méritos que más respeto genera entre rivales.",
    sections: [
      {
        heading: "Una tradición con raíces profundas",
        paragraphs: [
          "El viaje de la afición creció al ritmo del propio fútbol profesional. Cuando las comunicaciones mejoraron y el parque automovilístico se popularizó, seguir al equipo fuera de casa dejó de ser una excentricidad para convertirse en costumbre de peñas y grupos de amigos. Las finales de Copa y los partidos decisivos de ascenso han protagonizado algunos de los desplazamientos más recordados, con ciudades enteras volcadas y estadios neutrales teñidos de un solo color.",
          "En Segunda División, donde muchos clubes representan a ciudades medianas con una identidad muy marcada, el fenómeno es especialmente visible. Hay equipos cuyos seguidores llenan sistemáticamente el sector visitante de campos situados a cientos de kilómetros, una fidelidad que los propios rivales reconocen y que forma parte del prestigio de cada hinchada.",
        ],
      },
      {
        heading: "La logística invisible del desplazamiento",
        paragraphs: [
          "Detrás de cada grada visitante llena hay una organización que rara vez se ve. Las peñas negocian autobuses, los clubes gestionan entradas con el equipo local y la afición calcula horarios, precios y distancias. Viajar a ver a tu equipo en España puede implicar cruzar media península o volar a las islas, con el coste que eso supone para bolsillos modestos. Por eso los precios de las entradas visitantes y los horarios de los partidos —a veces fijados pensando más en la televisión que en quien viaja— son motivo permanente de reivindicación.",
          "En los últimos años, los acuerdos entre clubes para limitar el precio de las localidades visitantes han sido celebrados por las aficiones como un paso en la dirección correcta. La lógica es sencilla: una grada visitante llena mejora el espectáculo para todos, también para el equipo local, cuyo estadio gana ambiente y color.",
        ],
      },
      {
        heading: "El ritual del viaje",
        paragraphs: [
          "Quien ha viajado con su equipo conoce el ritual. La quedada a primera hora, la parada en un área de servicio convertida por un rato en territorio propio, la llegada a la ciudad rival con tiempo para comer y pasear con la camiseta puesta. El viaje crea una comunidad temporal donde se mezclan generaciones: abuelos que cuentan desplazamientos de otra época y jóvenes que viven su primera salida con la peña.",
          "Ese componente social explica que muchos aficionados recuerden con más cariño un desplazamiento que el propio partido. El resultado importa, claro, pero el viaje queda en la memoria como una pequeña aventura compartida. Cuando el equipo gana fuera, la vuelta es una fiesta; cuando pierde, el autobús de regreso es una terapia de grupo con cánticos incluidos.",
        ],
      },
      {
        heading: "Respeto entre hinchadas viajeras",
        paragraphs: [
          "La cultura del desplazamiento también ha generado códigos de respeto. Las aficiones que viajan saben lo que cuesta, y suelen reconocer el mérito de la hinchada rival que se presenta en su estadio en buen número. Ese reconocimiento mutuo, que se expresa en aplausos al sector visitante o en encuentros entre peñas, es una de las caras más amables del fútbol español.",
          "En una época en la que ver el partido desde casa es más fácil que nunca, seguir viajando es casi un acto de resistencia romántica. La afición que se desplaza demuestra que el fútbol, para ella, no es un contenido que se consume, sino un lugar al que se va. Y mientras haya carreteras, trenes y gradas visitantes, esa parte del juego seguirá viva.",
        ],
      },
    ],
  },
  {
    slug: "la-cantera-del-futbol-espanol",
    title: "La cantera: la fábrica de identidad del fútbol español",
    description:
      "De Lezama a La Masía, de la fábrica madridista a las academias de clubes modestos: por qué la cantera es el activo más valioso del fútbol español.",
    category: "cantera",
    tags: ["formación", "juveniles", "identidad"],
    sectionHref: "/laboratorio",
    sectionLabel: "Laboratorio",
    publishedAt: "2026-12-17",
    intro:
      "Pocos países han convertido la formación de futbolistas en una seña de identidad como España. La cantera no es solo una fuente de jugadores baratos: es una manera de entender el juego, un vínculo entre el club y su territorio y, en muchos casos, la única vía de supervivencia económica. En el Laboratorio de la República nos gustan los experimentos, pero la cantera es el experimento más serio y duradero del fútbol español: lleva décadas produciendo talento con una regularidad asombrosa.",
    sections: [
      {
        heading: "Modelos que hicieron escuela",
        paragraphs: [
          "Algunas canteras españolas son conocidas en todo el mundo. Lezama, la factoría del Athletic Club, sostiene desde hace décadas una filosofía singular: competir en la élite con jugadores formados en su entorno. La Masía, la residencia formativa del FC Barcelona, se convirtió en símbolo de un estilo de juego basado en la posesión y la técnica, y su influencia se extendió mucho más allá del club. La cantera del Real Madrid, por su parte, ha producido generaciones de futbolistas que han poblado las plantillas de media Europa, además de nutrir a su primer equipo.",
          "Pero la cantera española no es solo cosa de grandes. Clubes como la Real Sociedad, el Villarreal, el Espanyol, el Celta o el Sporting de Gijón han construido su identidad sobre la formación, y en Segunda División son muchos los equipos que cada temporada hacen debutar a jóvenes de su casa. Esa red de academias repartida por todo el país explica la profundidad del talento español: el jugador que no llega en un sitio encuentra su oportunidad en otro.",
        ],
      },
      {
        heading: "Formar personas, no solo futbolistas",
        paragraphs: [
          "Las academias modernas han profesionalizado mucho más que el entrenamiento. Hoy un canterano de un club profesional cuenta con apoyo escolar, seguimiento médico y nutricional, preparación psicológica y orientación para una carrera que, estadísticamente, muy pocos completarán en la élite. Esa dimensión educativa es esencial: la inmensa mayoría de los niños que entran en una cantera no serán futbolistas profesionales, y el sistema tiene la obligación de devolverlos a la sociedad mejor formados de lo que entraron.",
          "También ha cambiado la captación. Los clubes observan el fútbol base de todo el país —y cada vez más, de fuera— y la competencia por los jóvenes talentos es feroz. Eso plantea debates legítimos sobre la edad a la que un niño debe alejarse de su casa, el papel de los representantes en edades tempranas y la protección del menor frente a un mercado que a veces se mueve demasiado rápido.",
        ],
      },
      {
        heading: "El salto al primer equipo",
        paragraphs: [
          "El momento crítico de toda cantera es el debut. Entre el fútbol juvenil y el profesional hay un abismo físico, táctico y mediático que muchos talentos no logran cruzar. Los filiales que compiten en categorías sénior, las cesiones a equipos de Segunda o de Primera Federación y la paciencia de los entrenadores son las herramientas habituales para tender ese puente.",
          "La afición, por su parte, suele tener una relación especial con el canterano. Al jugador de la casa se le perdona más, se le espera más y se le celebra el doble, porque representa la continuidad del club: es el niño que estaba en la grada y ahora defiende el escudo. Cuando un equipo salta al campo con varios canteranos, la grada siente que el club, de algún modo, se está representando a sí mismo.",
        ],
      },
      {
        heading: "Un activo deportivo y económico",
        paragraphs: [
          "En tiempos de control económico, la cantera es también una estrategia financiera. Un jugador formado en casa llega al primer equipo sin coste de traspaso y, si triunfa y sale, deja una plusvalía limpia en las cuentas. Para los clubes modestos, esa ecuación puede sostener el presupuesto de varias temporadas; para los grandes, es una fuente constante de recursos y de identidad.",
          "Por todo ello, la cantera seguirá siendo el corazón del fútbol español. Los fichajes millonarios ocupan los titulares, pero la salud profunda de nuestro fútbol se mide en los campos de entrenamiento donde cada tarde miles de niños aprenden a jugar. Ahí, lejos de los focos, se fabrica el futuro.",
        ],
      },
    ],
  },
  {
    slug: "el-playoff-de-ascenso-a-primera",
    title: "El playoff de ascenso: cuatro equipos, un billete y dos semanas de infarto",
    description:
      "Historia, formato y drama del playoff de Segunda División: la eliminatoria que convierte junio en el mes más emocionante del fútbol español.",
    category: "segunda-division",
    tags: ["playoff", "ascenso", "Primera División"],
    sectionHref: "/parlamento",
    sectionLabel: "Parlamento",
    publishedAt: "2026-12-17",
    intro:
      "Cuando la temporada regular termina, en Segunda División empieza otra competición: breve, cruel y adictiva. El playoff de ascenso enfrenta a los equipos clasificados entre el tercer y el sexto puesto por la última plaza en Primera. Dos eliminatorias a ida y vuelta concentran en unas dos semanas la ilusión y el miedo de todo un año. Para muchos aficionados, no hay nada en el fútbol español comparable a esas noches de junio.",
    sections: [
      {
        heading: "Un formato con historia",
        paragraphs: [
          "La promoción de ascenso tiene una larga tradición en España, con formatos que han ido cambiando a lo largo de las décadas: eliminatorias entre equipos de Primera y Segunda, liguillas y, desde la temporada 2010-11, el playoff actual entre los clasificados del tercer al sexto puesto de la categoría de plata. La idea de fondo siempre ha sido la misma: dar una segunda oportunidad a quien no logró el ascenso directo y mantener la emoción hasta el final del curso.",
          "El diseño vigente premia la clasificación regular con ventajas concretas. En caso de empate en la eliminatoria, tras la prórroga, avanza el equipo mejor clasificado, sin tanda de penaltis. Ese detalle, muy debatido, busca que los cuarenta y dos partidos de liga pesen también en junio: quedar tercero no es lo mismo que quedar sexto, aunque ambos disputen el mismo playoff.",
        ],
      },
      {
        heading: "La psicología de la eliminatoria",
        paragraphs: [
          "El playoff es un torneo de estados de ánimo. El equipo que llega en racha, aunque haya quedado sexto, suele ser temido por todos; el que se ha descolgado del ascenso directo en las últimas jornadas carga con una decepción que puede pesar más que cualquier planteamiento táctico. Entrenadores y jugadores repiten que es una competición distinta, donde la gestión emocional vale tanto como el fútbol.",
          "También es un escenario de héroes inesperados. Goles en el descuento, porteros que se agigantan, futbolistas secundarios que aparecen en el momento decisivo: el playoff fabrica recuerdos que las aficiones guardan durante generaciones. Y fabrica, igualmente, cicatrices: quedarse a un gol de Primera después de diez meses de esfuerzo es una de las experiencias más duras que puede vivir una hinchada.",
        ],
      },
      {
        heading: "El premio y el precio",
        paragraphs: [
          "Ascender a Primera transforma a un club: ingresos televisivos mucho mayores, escaparate internacional, revalorización de la plantilla y una inyección de ilusión en la ciudad. Por eso el playoff se vive también en los despachos, donde se calculan presupuestos que dependen de un balón que entre o que se vaya fuera. Pocas veces el deporte y la economía se dan la mano de forma tan literal.",
          "El reverso es el desgaste. Los equipos que disputan el playoff terminan la temporada más tarde, con menos vacaciones y menos tiempo para planificar la siguiente campaña, asciendan o no. Los que pierden deben recomponerse anímica y deportivamente en pocas semanas, a menudo viendo cómo sus mejores jugadores salen hacia la categoría que se les escapó. La historia de Segunda está llena de equipos que necesitaron años para recuperarse de un playoff perdido.",
        ],
      },
      {
        heading: "¿Es justo el playoff?",
        paragraphs: [
          "El debate sobre la justicia del formato es permanente y ocupa buena parte de las sesiones de nuestro Parlamento. Sus defensores argumentan que mantiene viva la liga hasta el final, premia el espectáculo y da opciones a más aficiones. Sus críticos sostienen que un equipo tercero, con muchos más puntos que el sexto, no debería jugarse el ascenso en dos partidos donde puede pasar cualquier cosa.",
          "Sea cual sea la opinión, el playoff se ha convertido en una institución del fútbol español. Cada junio, estadios llenos, desplazamientos masivos y audiencias notables demuestran que el formato ha conectado con la afición. Quizá porque resume lo mejor y lo peor del fútbol: la certeza de que nada está escrito hasta el último minuto.",
        ],
      },
    ],
  },
  {
    slug: "estadios-historicos-del-futbol-espanol",
    title: "Estadios históricos: catedrales de barrio del fútbol español",
    description:
      "San Mamés, el Ramón Sánchez-Pizjuán, Mestalla, el Benito Villamarín o El Molinón: un recorrido por los campos que guardan la memoria del fútbol español.",
    category: "historia",
    tags: ["estadios", "memoria", "patrimonio"],
    sectionHref: "/multiverso",
    sectionLabel: "Multiverso",
    publishedAt: "2026-12-17",
    intro:
      "Antes de que el fútbol se jugara en estadios multifuncionales de cristal y acero, se jugaba en campos encajados entre calles, con gradas que se asomaban a los balcones de los vecinos. España conserva algunos de los estadios con más solera de Europa, lugares donde la arquitectura y la memoria se confunden. Recorrerlos es recorrer la historia del fútbol español, y también imaginar —como hacemos en el Multiverso— cómo habría sido este deporte sin ellos.",
    sections: [
      {
        heading: "Campos que nacieron con el siglo",
        paragraphs: [
          "El Molinón, en Gijón, presume de ser el estadio más antiguo del fútbol profesional español en uso continuado, con orígenes que se remontan a principios del siglo XX. Su ubicación, junto al río Piles y a un paso del centro, resume la época en la que los campos formaban parte del tejido urbano y no de la periferia. Algo parecido ocurre con otros recintos centenarios que han sobrevivido a guerras, reformas y cambios de categoría sin perder su sitio en la ciudad.",
          "Mestalla, la casa del Valencia CF inaugurada en los años veinte, es otro ejemplo de estadio vertical y encajonado, famoso por la inclinación de sus gradas y por un ambiente que los rivales han temido durante generaciones. Su futuro traslado a un nuevo recinto lleva años debatiéndose, y el debate ilustra el dilema de muchos clubes históricos: modernizar sin amputar la memoria.",
        ],
      },
      {
        heading: "La catedral y los estadios de la pasión",
        paragraphs: [
          "San Mamés, en Bilbao, es conocido como la Catedral, un apodo que dice mucho de la relación entre el Athletic Club y su afición. El estadio actual, inaugurado en la pasada década sobre el solar del antiguo, logró algo difícil: ser nuevo sin parecer ajeno, manteniendo la presión de las gradas sobre el césped y el ritual de un club con una filosofía única. Es, probablemente, el mejor ejemplo español de cómo renovar un templo sin profanarlo.",
          "En Sevilla, el Ramón Sánchez-Pizjuán y el Benito Villamarín representan dos maneras de vivir la misma pasión. El primero, casa del Sevilla FC, se ha ganado fama de fortaleza europea; el segundo, hogar del Real Betis, es uno de los campos con mayor capacidad del país y escenario de una de las aficiones más numerosas y ruidosas. Que una misma ciudad albergue dos estadios de ese calibre explica por sí solo la intensidad del derbi sevillano.",
        ],
      },
      {
        heading: "Estadios que cambiaron de casa",
        paragraphs: [
          "No todos los templos han sobrevivido. Algunos clubes abandonaron sus campos históricos para mudarse a recintos modernos, ganando comodidad y perdiendo, a veces, parte de su alma. El Atlético de Madrid dejó el Vicente Calderón, a orillas del Manzanares, para instalarse en el Metropolitano; el RCD Espanyol se despidió de Sarrià y de Montjuïc antes de encontrar su casa actual en Cornellà. Cada mudanza deja una generación de aficionados que sigue señalando el solar vacío al pasar.",
          "También hay estadios que se reinventaron sobre sí mismos. El Santiago Bernabéu y el Camp Nou, los dos colosos del fútbol español, han sido objeto de grandes remodelaciones para adaptarse a la era del espectáculo global, con cubiertas, pantallas y espacios comerciales. Su escala es otra liga, pero comparten con los campos modestos la misma función esencial: ser el lugar donde una comunidad se reconoce.",
        ],
      },
      {
        heading: "El estadio como patrimonio",
        paragraphs: [
          "En los últimos años ha crecido la conciencia de que los estadios históricos son patrimonio cultural, no solo instalaciones deportivas. Museos, visitas guiadas y homenajes a los viejos campos forman parte de la oferta de muchos clubes, y las aficiones defienden con uñas y dientes los símbolos de su casa: una grada, una portería, un mosaico, el nombre de siempre.",
          "Al final, un estadio es mucho más que hormigón. Es el sitio donde un abuelo llevó a su nieto por primera vez, donde se celebró un ascenso y donde se lloró un descenso. Mientras esos recuerdos sigan habitando las gradas, las catedrales de barrio del fútbol español seguirán en pie, aunque cambien las sillas y se renueve la fachada.",
        ],
      },
    ],
  },
  {
    slug: "como-funciona-el-ascenso-y-descenso-en-espana",
    title: "Ascenso y descenso en España: cómo funciona el sistema de ligas",
    description: "Guía clara del ascenso y descenso entre Primera y Segunda División: plazas directas, playoff, descensos y por qué cada punto vale tanto.",
    category: "primera-division",
    tags: ["ascenso", "descenso", "Primera División", "Segunda División"],
    sectionHref: "/quiniela",
    sectionLabel: "Quiniela",
    publishedAt: "2026-12-18",
    intro: "Si buscas cómo funciona el ascenso y el descenso en el fútbol español, la respuesta corta es sencilla y la larga es apasionante. Primera División reúne a veinte equipos y Segunda a veintidós, conectados por una puerta giratoria que cada temporada cambia la vida de seis clubes. Entender ese sistema ayuda a leer la clasificación con otros ojos: no solo importa quién va primero, importa quién está a un punto de caer o de subir.",
    sections: [
      { heading: "Cuántos suben y cuántos bajan", paragraphs: ["De Primera División descienden los tres últimos clasificados. Desde Segunda ascienden directamente los dos primeros, y el tercer ascenso se decide en un playoff entre los equipos que terminan entre el tercer y el sexto puesto. Ese equilibrio mantiene el tamaño de ambas categorías y crea dos finales de temporada simultáneas: la lucha por evitar el descenso arriba y la carrera por el ascenso abajo.", "El sistema premia la regularidad durante casi todo el año, pero reserva una última emoción para junio. Por eso una clasificación de Segunda puede parecer tranquila en invierno y convertirse en un terremoto en primavera, cuando media tabla sigue con opciones de playoff."] },
      { heading: "Por qué el descenso es tan duro", paragraphs: ["Bajar de Primera no es solo un golpe deportivo. Supone menos ingresos televisivos, plantillas que deben reajustarse y una afición que pasa de recibir a los grandes a reconstruir la ilusión en campos muy distintos. Las ayudas económicas decrecientes intentan suavizar la caída, pero el primer año en Segunda suele decidir si un club se rearma o se atasca.", "Aun así, el descenso también puede ser un reinicio. Muchos clubes han usado Segunda para ordenar cuentas, dar minutos a canteranos y volver con una identidad más clara. La puerta giratoria castiga, pero también ofrece segundas oportunidades."] },
      { heading: "Cómo seguirlo sin perderte", paragraphs: ["La mejor forma de entender el sistema es mirar la clasificación por zonas: ascenso directo, playoff, zona tranquila y descenso. En La República puedes contrastar tu lectura con la afición votando en el Parlamento y poniendo a prueba tu olfato en la quiniela de cada jornada.", "Cuando un equipo encadena tres victorias en Segunda, rara vez es un detalle menor: puede saltar de la zona de nadie al playoff. Y cuando un Primera pierde tres partidos seguidos, la palabra descenso aparece aunque el calendario parezca amable. Esa tensión permanente es el motor del fútbol español."] },
    ],
  },
  {
    slug: "que-es-la-quiniela-de-futbol-y-como-se-juega",
    title: "Qué es la quiniela de fútbol y cómo se juega: guía para empezar",
    description: "1, X o 2: qué significa cada signo, cómo se acierta una quiniela de Primera y Segunda y consejos para jugarla con cabeza.",
    category: "primera-division",
    tags: ["quiniela", "1X2", "guía"],
    sectionHref: "/quiniela",
    sectionLabel: "Quiniela",
    publishedAt: "2026-12-18",
    intro: "La quiniela es uno de los juegos más arraigados del fútbol español: predecir si cada partido termina con victoria local, empate o victoria visitante. Su encanto está en la sencillez. Tres signos, una jornada entera y la sensación de que sabes de fútbol hasta que el domingo por la tarde te demuestra lo contrario.",
    sections: [
      { heading: "Qué significa 1, X y 2", paragraphs: ["El 1 indica victoria del equipo local, la X empate y el 2 victoria del visitante. No importa el marcador exacto ni quién marque: solo el signo final. Esa simplicidad convierte partidos muy distintos en una misma pregunta: ¿quién se lleva los puntos?", "En una quiniela de jornada se combinan partidos de Primera y Segunda División, lo que obliga a mirar más allá de los equipos grandes. Ahí suele estar la diferencia entre acertar por costumbre y acertar por conocimiento."] },
      { heading: "Cómo pensar cada signo", paragraphs: ["Antes de marcar, conviene mirar tres cosas: momento de forma, fortaleza en casa o fuera y contexto del partido. Un derbi, un equipo jugándose el descenso o un visitante que rota pensando en Europa pueden cambiar un pronóstico que en la clasificación parecía claro.", "También ayuda respetar el empate. La X es el signo que más se olvida y el que más quinielas rompe. En Segunda División, donde la igualdad es norma, despreciar el empate es una forma rápida de quedarse sin pleno."] },
      { heading: "Juega la quiniela de la República", paragraphs: ["En La República del Fútbol la quiniela es un juego de puntos de ciudadano, sin dinero: eliges tus signos, guardas tu pronóstico y sumas cuando aciertas. Puedes retar a otros aficionados compartiendo tu quiniela y comparar tu lectura de la jornada con la de la comunidad.", "La gracia no es solo acertar, es discutir por qué. Cada signo es una opinión sobre el fútbol español, y cada jornada ofrece una nueva oportunidad de demostrar que tu intuición vale más que la de la grada de al lado."] },
    ],
  },
  {
    slug: "como-leer-la-clasificacion-de-la-liga",
    title: "Cómo leer la clasificación de LaLiga: puntos, golaveraje y zonas clave",
    description: "Qué significan los puntos, la diferencia de goles y los desempates en Primera y Segunda División, explicado sin tecnicismos.",
    category: "segunda-division",
    tags: ["clasificación", "golaveraje", "LaLiga"],
    sectionHref: "/resultados",
    sectionLabel: "Resultados",
    publishedAt: "2026-12-18",
    intro: "La clasificación parece una tabla fría, pero cuenta la temporada entera en pocas columnas. Saber leerla permite entender por qué un empate puede valer oro, por qué un equipo está por encima de otro con los mismos puntos y qué zonas de la tabla esconden la verdadera tensión de cada jornada.",
    sections: [
      { heading: "Puntos y partidos: la base", paragraphs: ["Cada victoria suma tres puntos, el empate uno y la derrota ninguno. La columna de partidos jugados importa porque no siempre todos han disputado el mismo número de encuentros: un equipo con un partido menos puede estar, en realidad, mejor de lo que sugiere su posición.", "Las victorias, empates y derrotas completan el retrato. Dos equipos con los mismos puntos pueden llegar ahí de formas opuestas: uno ganando y perdiendo mucho, otro empatando casi siempre. El primero suele tener más techo; el segundo, más suelo."] },
      { heading: "El golaveraje y los desempates", paragraphs: ["Cuando hay empate a puntos, el fútbol español mira primero los enfrentamientos directos entre los equipos implicados y después la diferencia general de goles. Por eso un gol en el descuento puede valer más que un punto: puede cambiar un desempate meses después.", "Conviene no obsesionarse con la diferencia de goles en otoño, pero sí vigilarla en primavera. En Segunda División, donde varios equipos pueden terminar igualados, el golaveraje decide playoffs y descensos con una crueldad muy particular."] },
      { heading: "Las zonas que importan", paragraphs: ["En Primera, la tabla se lee por Europa y por descenso. En Segunda, por ascenso directo, playoff y permanencia. La zona tranquila existe, pero en el fútbol español rara vez es tranquila durante mucho tiempo: dos resultados mueven a un equipo de un barrio a otro de la clasificación.", "En La República puedes seguir resultados y clasificaciones reales y votar qué equipo crees que acabará en cada zona. Leer bien la tabla es el primer paso para opinar con fundamento en el Parlamento."] },
    ],
  },
  {
    slug: "que-es-el-fuera-de-juego-explicado-facil",
    title: "Qué es el fuera de juego en fútbol, explicado fácil con ejemplos",
    description: "La regla del fuera de juego sin líos: posición adelantada, momento del pase, excepciones y por qué el VAR lo mide al milímetro.",
    category: "arbitraje",
    tags: ["fuera de juego", "reglas", "VAR"],
    sectionHref: "/tribunal-supremo",
    sectionLabel: "Tribunal Supremo",
    publishedAt: "2026-12-18",
    intro: "El fuera de juego es la regla que más discusiones genera en cualquier grada. Parece sencilla —no vale estar adelantado— pero esconde matices que explican goles anulados, celebraciones interrumpidas y debates eternos sobre centímetros. Explicada con calma, se entiende en dos minutos.",
    sections: [
      { heading: "La idea básica", paragraphs: ["Un jugador está en posición de fuera de juego si, en el momento en que un compañero toca el balón para pasárselo, está más cerca de la línea de gol rival que el balón y que el penúltimo defensor. Normalmente ese penúltimo defensor es el último jugador de campo, porque el portero cuenta como uno de los dos últimos.", "La clave es el momento del pase, no el de la recepción. Un delantero puede recibir el balón muy adelantado si cuando salió el pase estaba en línea o por detrás. Por eso los buenos delanteros viven en el límite: arrancan un instante antes que la defensa."] },
      { heading: "Estar adelantado no siempre es infracción", paragraphs: ["La posición por sí sola no se sanciona. Hay infracción cuando el jugador interviene en el juego, interfiere en un adversario o saca ventaja de esa posición. Tampoco hay fuera de juego en saque de banda, saque de esquina ni saque de meta, tres excepciones que conviene memorizar.", "También importa qué parte del cuerpo cuenta: valen las partes con las que se puede marcar gol legalmente. De ahí las revisiones milimétricas con hombros, rodillas y pies que tanto enfadan cuando el gol se anula por una distancia invisible a simple vista."] },
      { heading: "El VAR y los centímetros", paragraphs: ["La tecnología ha convertido una regla de ojo humano en una medición casi de laboratorio. Eso ha reducido errores claros, pero ha abierto otro debate: si el espíritu de la norma era evitar que un delantero esperara junto al portero, ¿tiene sentido anular por un dedo adelantado?", "En el Tribunal Supremo de la República esa discusión sigue viva. Vota tu veredicto: precisión total o margen para el atacante. Pocas preguntas dividen tanto a la afición española."] },
    ],
  },
  {
    slug: "los-apodos-de-los-equipos-de-futbol-espanol",
    title: "Apodos de los equipos españoles: de dónde vienen los nombres de guerra",
    description: "Colchoneros, culés, merengues, leones, txuri-urdin o franjirrojos: el origen de los apodos más conocidos del fútbol español.",
    category: "historia",
    tags: ["apodos", "historia", "clubes"],
    sectionHref: "/guerra-de-aficiones",
    sectionLabel: "Guerra de Aficiones",
    publishedAt: "2026-12-18",
    intro: "En España, casi ningún equipo se llama solo por su nombre. Los apodos forman parte del escudo invisible de cada club: resumen colores, barrios, oficios y viejas burlas convertidas en orgullo. Conocer su origen es una forma rápida de entender la cultura del fútbol español.",
    sections: [
      { heading: "Apodos nacidos de los colores", paragraphs: ["Muchos sobrenombres vienen de la camiseta. Los franjirrojos del Rayo Vallecano, los blanquiazules de varios clubes o los txuri-urdin de la Real Sociedad —blanco y azul en euskera— describen lo que se ve en el campo. Otros, como los rojiblancos, se comparten entre rivales y necesitan apellido geográfico para no confundirse.", "El apodo colchonero del Atlético de Madrid se asocia tradicionalmente a las fundas de colchón a rayas rojiblancas de otra época, una imagen doméstica que la afición convirtió en identidad. Pocos ejemplos muestran mejor cómo una burla puede transformarse en bandera."] },
      { heading: "Apodos con historia social", paragraphs: ["Culés y merengues, los apodos de Barcelona y Real Madrid, tienen orígenes populares muy repetidos: los traseros de los aficionados asomando en las gradas antiguas del campo barcelonés y el color blanco asociado al dulce madrileño. Sean exactos o embellecidos por el tiempo, hoy funcionan como nombres de guerra asumidos con orgullo.", "Los leones del Athletic Club remiten a San Mamés y a la fuerza simbólica del equipo bilbaíno. En otros lugares, los apodos recuerdan oficios, animales o rasgos de la ciudad, y se transmiten de padres a hijos como parte del aprendizaje de ser aficionado."] },
      { heading: "El apodo como identidad", paragraphs: ["Un buen apodo condensa una historia en una palabra. Sirve para cantar, para titular un periódico y para reconocerse lejos de casa. También marca territorio: llamar a un rival por un apodo que no acepta puede ser la primera provocación de un derbi.", "En la Guerra de Aficiones de la República, cada hinchada defiende su nombre y su relato. Porque en el fútbol español, antes que el escudo, muchas veces llega el apodo."] },
    ],
  },
  {
    slug: "como-elegir-equipo-de-futbol-y-hacerse-aficionado",
    title: "Cómo elegir equipo de fútbol: guía honesta para nuevos aficionados",
    description: "Ciudad, familia, estilo de juego o una historia que te atrape: cómo elegir equipo en Primera o Segunda sin que nadie te lo imponga.",
    category: "aficiones",
    tags: ["afición", "nuevos aficionados", "identidad"],
    sectionHref: "/cuenta",
    sectionLabel: "Hazte ciudadano",
    publishedAt: "2026-12-18",
    intro: "Elegir equipo parece una decisión menor hasta que descubres que dura toda la vida. En España, la mayoría hereda los colores en casa, pero cada temporada hay quien llega al fútbol por primera vez y se pregunta por dónde empezar. No hay una respuesta correcta, aunque sí formas honestas de encontrar tu sitio en la grada.",
    sections: [
      { heading: "Empieza por tu ciudad", paragraphs: ["El equipo de tu ciudad o de tu barrio ofrece algo que ningún grande puede copiar: cercanía. Puedes ir al estadio, conocer a otros aficionados y sentir que el club forma parte de tu vida cotidiana. En Segunda División, además, la relación entre equipo y ciudad suele ser especialmente estrecha.", "Apoyar al equipo local no impide admirar a otros, pero crea un vínculo distinto. Cuando ese club asciende, desciende o gana un derbi, la noticia se vive en tu calle, no solo en una pantalla."] },
      { heading: "Mira cómo juega y cómo se comporta", paragraphs: ["Hay equipos que enamoran por su estilo: presión alta, cantera, valentía con balón o resistencia heroica. Otros atrapan por su afición, su estadio o su manera de cuidar la identidad. Ver varios partidos completos, no solo resúmenes, ayuda a descubrir qué fútbol te hace quedarte hasta el final.", "También conviene observar los valores. Un club que apuesta por jóvenes, respeta a su gente y compite con dignidad puede darte más alegrías a largo plazo que una racha de títulos sin conexión emocional."] },
      { heading: "Hazte ciudadano de la República", paragraphs: ["Sea cual sea tu equipo, en La República del Fútbol puedes votar, hacer la quiniela, defender a tu afición y subir en el ranking de ciudadanos. Elegir colores es el principio; participar cada jornada es lo que convierte una simpatía en afición.", "Y si todavía dudas, no pasa nada. Mira partidos, escucha gradas y deja que una historia te elija a ti. En el fútbol español, casi siempre ocurre así."] },
    ],
  },

];

// Máximo 8 artículos visibles (decisión editorial): mezcla de evergreen
// y SEO. El resto queda guardado para rotación, fuera de listados,
// sitemap y rutas; sus URLs redirigen a /articulos (next.config.ts).
const VISIBLE_SLUGS = [
  "que-es-la-quiniela-de-futbol-y-como-se-juega",
  "como-funciona-el-ascenso-y-descenso-en-espana",
  "segunda-division-la-liga-mas-igualada",
  "la-cultura-del-derbi-en-espana",
  "el-var-y-la-polemica-arbitral",
  "como-leer-la-clasificacion-de-la-liga",
  "que-es-el-fuera-de-juego-explicado-facil",
  "el-playoff-de-ascenso-a-primera",
];
export const MAX_ARTICULOS_VISIBLES = 8;
export const articles: Article[] = VISIBLE_SLUGS.map(
  (slug) => allArticles.find((a) => a.slug === slug)!,
).filter(Boolean).slice(0, MAX_ARTICULOS_VISIBLES);
/** Los 8 estáticos: fallback si Supabase no responde o aún no hay rotación. */
export const articulosEstaticos = articles;

export function getArticle(slug: string, lista: Article[] = articles): Article | undefined {
  return lista.find((a) => a.slug === slug);
}

/** Fecha de publicación en español, p. ej. «18 de diciembre de 2026». */
export function fechaArticulo(article: Article): string {
  const d = new Date(article.publishedAt);
  if (Number.isNaN(d.getTime())) return ARTICLE_DATE_LABEL;
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" }).format(d);
}

export function readingMinutes(article: Article): number {
  const words = [
    article.intro,
    ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
  ]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function categoryOf(article: Article): Category {
  return getCategory(article.category) ?? { slug: article.category, label: article.category, description: "" };
}

/** Categorías con al menos un artículo, en el orden de la taxonomía. */
export function usedCategories(lista: Article[] = articles): (Category & { count: number })[] {
  const conocidas = categories.map((c) => ({ ...c, count: lista.filter((a) => a.category === c.slug).length }));
  const extra = [...new Set(lista.map((a) => a.category))]
    .filter((slug) => !categories.some((c) => c.slug === slug))
    .map((slug) => ({ slug, label: slug, description: "", count: lista.filter((a) => a.category === slug).length }));
  return [...conocidas, ...extra].filter((c) => c.count > 0);
}

export function articlesByCategory(slug: string, lista: Article[] = articles): Article[] {
  return lista.filter((a) => a.category === slug);
}

/** Relacionados: primero los de la misma categoría, después el resto. */
export function relatedArticles(article: Article, limit = 3, lista: Article[] = articles): Article[] {
  const others = lista.filter((a) => a.slug !== article.slug);
  return [
    ...others.filter((a) => a.category === article.category),
    ...others.filter((a) => a.category !== article.category),
  ].slice(0, limit);
}

/** ¿El artículo está ahora en su ventana anticipada solo para premium? */
export function esArticuloAnticipado(article: Article, ahora = new Date()): boolean {
  if (!article.premiumHasta) return false;
  const hasta = new Date(article.premiumHasta).getTime();
  if (Number.isNaN(hasta) || ahora.getTime() >= hasta) return false;
  if (article.visibleDesde) {
    const desde = new Date(article.visibleDesde).getTime();
    if (!Number.isNaN(desde) && ahora.getTime() < desde) return false;
  }
  return true;
}

/** Fecha/hora en que un artículo anticipado se abre a todo el mundo. */
export function aperturaPublica(article: Article): Date | null {
  if (!article.premiumHasta) return null;
  const d = new Date(article.premiumHasta);
  return Number.isNaN(d.getTime()) ? null : d;
}
