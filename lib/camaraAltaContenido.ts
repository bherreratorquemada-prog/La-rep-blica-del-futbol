// SOLO SERVIDOR. Cuerpo de las piezas de la Cámara Alta.
// No importar desde componentes cliente: se sirve vía
// /api/camara-alta/[slug] tras verificar la suscripción premium.
// Contenido editorial original y evergreen: sin resultados ni cifras de
// actualidad inventadas.

export type CuerpoPieza = { intro: string; secciones: { heading: string; paragraphs: string[] }[] };

export const cuerposCamaraAlta: Record<string, CuerpoPieza> = {
  "como-se-gana-una-liga-en-febrero": {
    intro:
      "Cada temporada se repite el mismo relato: la liga se decide en abril, en el clásico, en la última jornada. Es un relato cómodo y casi siempre falso. Cuando llega abril, la mayoría de los campeonatos ya están escritos; lo que queda es firmar el acta. El tramo que de verdad separa al campeón del aspirante es el invierno: diciembre y febrero, con el calendario apretado, las competiciones europeas de vuelta y las plantillas al límite. Ahí, en silencio y sin focos, se gana una liga.",
    secciones: [
      {
        heading: "El invierno castiga a las plantillas cortas",
        paragraphs: [
          "En otoño todo el mundo está fresco y los once titulares bastan para competir. En invierno cambia el paisaje: se acumulan los minutos, aparecen las lesiones musculares, las sanciones por ciclo de tarjetas y los partidos entre semana. El equipo que en septiembre ganaba con su once de gala descubre en febrero que necesita dieciocho jugadores fiables, no once. Por eso los campeones suelen ser los equipos con mejor banquillo, no necesariamente con mejor once inicial.",
          "La gestión de minutos es la primera gran decisión del entrenador en ese tramo. Rotar a tiempo, aunque cueste algún punto en diciembre, compra piernas para marzo. No rotar sale más caro: el equipo llega fundido al tramo decisivo y empieza a perder partidos que antes ganaba por inercia. La afición lo nota antes que la estadística: el equipo presiona un metro más atrás, llega un segundo tarde a los duelos y los últimos minutos se hacen eternos.",
        ],
      },
      {
        heading: "Europa como aliada o como trampa",
        paragraphs: [
          "Para los equipos que juegan competición europea, febrero trae las eliminatorias: viajes, prórrogas posibles y partidos de máxima exigencia pegados a jornadas de liga. Es el momento en el que muchos aspirantes se desinflan, obligados a elegir. El campeón, en cambio, suele ser el que mejor convive con ese doble frente: plantilla amplia, plan de partido adaptable y una idea clara de qué partidos se pueden ganar al ochenta por ciento.",
          "También hay un efecto psicológico. Ganar en Europa en febrero dispara la confianza y hace que la liga parezca más fácil; caer eliminado puede hundir el ánimo o, al contrario, liberar el calendario y convertir al equipo en una apisonadora doméstica. La historia del fútbol español está llena de ambos casos, y por eso los entrenadores hablan tanto de «gestionar los momentos»: en invierno, el estado de ánimo vale puntos.",
        ],
      },
      {
        heading: "La señal que anuncia al campeón",
        paragraphs: [
          "Si hay un indicador fiable, es este: el equipo que en febrero gana los partidos feos. El 1-0 en un campo pesado, con tres titulares fuera y sin jugar bien, es el partido que separa a los campeones. No se trata de brillantez, sino de oficio: defender el área propia, aprovechar el balón parado y no regalar transiciones. Los aspirantes suelen perder esos partidos; los campeones los coleccionan.",
          "Por eso, cuando en la República discutimos quién ganará la liga, conviene mirar menos la clasificación de noviembre y más la enfermería y el banquillo de febrero. La primavera pone el trofeo, pero el invierno decide quién lo levanta.",
        ],
      },
    ],
  },
  "el-arte-de-defender-un-resultado": {
    intro:
      "Pocos debates dividen tanto a una grada como este: tu equipo gana 1-0, quedan veinte minutos y el entrenador mete un central. ¿Cobardía o inteligencia? La respuesta honesta es que depende de cómo se defienda. Encerrarse en el área propia es invitar al empate; defender bien un resultado es otra cosa: un arte táctico con principios muy claros que los grandes equipos dominan y los demás improvisan.",
    secciones: [
      {
        heading: "Replegar no es lo mismo que encerrarse",
        paragraphs: [
          "El error más común es confundir bloque bajo con renuncia. Cuando un equipo se hunde hasta su propio área, entrega el balón, el territorio y la iniciativa, y convierte cada despeje en un nuevo ataque rival. El resultado es una cuenta atrás: centros, segundas jugadas y un gol que parece cuestión de tiempo. Defender un resultado con criterio significa mantener una altura razonable: bloque medio, líneas juntas y el equipo orientado hacia un costado, lejos de la portería.",
          "La clave está en seguir amenazando. Si el rival sabe que puede volcarse sin castigo, mete a todo el mundo en tu campo. Si, en cambio, dejas dos jugadores con capacidad de correr a la espalda, sus centrales dudan, su línea se retrasa unos metros y tu área respira. La mejor defensa de un 1-0 suele ser la amenaza permanente del 2-0.",
        ],
      },
      {
        heading: "Los cambios que protegen sin romper",
        paragraphs: [
          "El cambio defensivo bien hecho no consiste en acumular defensas, sino en refrescar piernas donde el equipo sufre: los carriles, donde se defienden los centros, y el centro del campo, donde se ganan las segundas jugadas. Meter un central más puede ayudar en el juego aéreo, pero si eso desordena las referencias en los centros laterales, el remedio es peor que la enfermedad: tres centrales mirándose entre sí mientras el delantero remata solo es una imagen clásica de los goles encajados en el descuento.",
          "También importa el reloj emocional. Un equipo que empieza a perder tiempo en el minuto 60 transmite miedo y contagia a la grada; uno que sigue jugando, aunque sea con posesiones cortas y seguras, transmite control. Los árbitros añaden lo que se pierde, así que la ganancia real de parar el partido es pequeña comparada con el mensaje que se envía: estamos sufriendo.",
        ],
      },
      {
        heading: "Sufrir como identidad",
        paragraphs: [
          "Hay aficiones que han hecho del sufrimiento una seña de identidad, y equipos enteros construidos para ganar partidos cortos. No es fútbol menor: es una especialidad que exige concentración, disciplina táctica y una portería bien defendida. En Segunda División, donde los márgenes son mínimos, saber defender un resultado vale ascensos enteros.",
          "Así que la próxima vez que tu entrenador meta un central con 1-0, no mires solo el cambio: mira dónde se coloca el equipo, si sigue saliendo a la contra y si el bloque respira. Ahí sabrás si está defendiendo el resultado o simplemente esperando a que se lo quiten.",
        ],
      },
    ],
  },
  "lo-que-tu-equipo-no-te-cuenta-del-mercado": {
    intro:
      "Cada verano, la afición pide fichajes como quien hace la lista de la compra, y cada verano el club responde con fichajes que nadie pidió: cesiones, jugadores libres, apuestas de futuro. No es tacañería ni falta de ambición, al menos no siempre. Detrás de cada mercado hay una contabilidad que la grada no ve y que decide, antes que el director deportivo, qué operaciones son posibles. Entenderla cambia por completo cómo se lee un mercado.",
    secciones: [
      {
        heading: "El límite salarial manda más que el presupuesto",
        paragraphs: [
          "En el fútbol español, un club no puede gastar en plantilla lo que quiere, sino lo que le permite su límite de coste de plantilla, calculado a partir de sus ingresos y su situación económica. Ese límite incluye salarios y amortizaciones, y se revisa con las cuentas que el club presenta. Por eso un equipo puede vender a su estrella y aun así no poder fichar a su sustituto ideal: la venta mejora las cuentas, pero el margen salarial disponible puede seguir siendo estrecho.",
          "Esto explica movimientos que desde fuera parecen absurdos: renovaciones que se atascan, fichajes que se caen a última hora porque no «caben» en el límite, o salidas de jugadores importantes a precios bajos para liberar masa salarial. El mercado, en realidad, empieza en la hoja de cálculo.",
        ],
      },
      {
        heading: "Amortizar: el fichaje que se paga en cuotas contables",
        paragraphs: [
          "Cuando un club ficha a un jugador por una cantidad importante con un contrato de varios años, ese coste no se apunta de golpe: se reparte, se amortiza, durante la duración del contrato. Un fichaje caro con contrato largo puede pesar cada año menos que uno barato con contrato corto. Por eso los clubes alargan contratos de jugadores jóvenes: reducen el coste anual, protegen el activo y dejan margen para otras operaciones.",
          "La cara oscura es que un fichaje fallido con contrato largo se convierte en una losa: su amortización y su salario ocupan límite durante años, y venderlo por menos de su valor contable genera pérdidas que también cuentan. Muchos mercados «sin fichajes» son, en realidad, mercados pagando los errores de mercados anteriores.",
        ],
      },
      {
        heading: "Cesiones, opciones y ingeniería financiera",
        paragraphs: [
          "Las cesiones con opción de compra, obligatoria o no, son la herramienta favorita para fichar hoy y pagar mañana. Permiten reforzar la plantilla sin cargar el coste completo en el ejercicio actual, a cambio de comprometer el futuro. Bien usadas, son un puente; mal usadas, hipotecan al club: llega el verano siguiente y el presupuesto ya está gastado en jugadores que ya estaban.",
          "A eso se suman las ventas de canteranos, que contablemente son beneficio casi puro porque su valor en libros es mínimo, y por eso aparecen tantas en los cierres de ejercicio. Cuando veas a tu club vender a una promesa de la casa en junio, probablemente no es una decisión deportiva: es el límite salarial pidiendo aire. La próxima vez que juzgues un mercado, pregunta primero cuánto margen tenía el club. La respuesta suele explicar casi todo.",
        ],
      },
    ],
  },
};
