# Cambios

Lo que cambia en cada versión de Rower. La versión de la app vive en `src/version.js`; esta lista empieza siempre por esa versión (lo comprueba `pruebas/version.test.mjs`).

## 0.179.0 · 2026-12-18

UX/UI ronda 4, lo que quedaba de UX4-18: un «?» en la barra en vez de la tarjeta de ayuda.

- **Arriba de Planes, Héroe, Progreso y Ajustes ya no sale la tarjeta «qué es esto»** con su «?» y su ×. Ocupaba la primera línea de cada pestaña en las dos primeras visitas.
- **En su lugar, un «?» fijo en la barra de arriba**, junto al estado de la remadora. Abre la guía rápida en el tema de la pestaña en la que estás, y se puede usar siempre, no solo las primeras veces.
- Ajustes › Ayuda pierde «Ver consejos otra vez», que solo servía para volver a sacar esas tarjetas.

## 0.178.0 · 2026-12-18

UX/UI ronda 4, lo que quedaba de UX4-9: tampoco Progreso, la hoja de la sesión ni la carrera llevan leyenda aparte.

- **Progreso › Forma y Curva de potencia:** «Condición», «Fatiga», «Frescura», «Últimas 6 semanas» y «Antes» van junto al final de su línea, en su color. Si dos acaban a la misma altura, se separan para no pisarse.
- **Progreso › Tendencia:** el nombre de cada serie va encima de su eje, como en «Últimos 5 minutos».
- **Hoja de la sesión:** «Watts», «Golpes/min» y «Pulso» van al final de su línea.
- **Modo remo con meta:** «Meta 5000 m», «Llevas» y «Proyección» se leen dentro de la gráfica.
- **Carrera en el modo remo:** sin la fila «Tú · rivales» arriba; cada carril ya lleva su nombre junto al bote.

## 0.177.0 · 2026-12-18

UX/UI ronda 4, pendientes: la tripulación sale de Ajustes (UX4-21).

- **Ajustes › Tu perfil ya no lleva la tarjeta «Tu puesto en la tripulación»:** repetía lo que se ve en Héroe › Tu mejora con el botón «Tripulación», que abre la escalera de los 5 puestos. Tu perfil queda solo con tus datos.
- Sin FTP todavía, ese botón de Héroe ya no se oculta: dice «Tripulación: los 5 puestos» y enseña cómo se gana el primero.

## 0.176.0 · 2026-12-18

UX/UI ronda 4, pendientes: piezas del bote con su forma (UX4-16).

- **En Tu bote, cada pieza se ve con su forma** en vez de un rectángulo de dos colores: la vela sobre el casco, las dos palas, el mascarón o la bandera, con sus colores. Las piezas de jefe siguen con su ilustración.

## 0.175.0 · 2026-12-18

UX/UI ronda 4, pendientes: rótulos en vez de leyendas en las gráficas del entrenamiento (UX4-9).

- **«Últimos 5 minutos» y la gráfica del modo remo ya no llevan leyenda:** «Watts» y «Golpes/min» van encima de su eje, en el color de su línea.
- **La gráfica del plan tampoco:** cada bloque con rango de watts dice su rango dentro de la gráfica («150–180 W»), como ya hacían los bloques libres o por golpes, y tu línea lleva «Tu potencia» al final. Fuera las cuatro o cinco muestras de color de debajo (Rango de potencia, Fuera de rango, Cualquier potencia, Sin tiempo fijo, Tu potencia), en Entrenar, en el modo remo, en la tarjeta Hoy y en el detalle del entrenamiento.

## 0.174.0 · 2026-12-17

UX/UI ronda 4, etapa 6: el resto de la ronda (UX4-18, UX4-21, UX4-23 y UX4-26).

- **Progreso sin gráfica vacía:** con menos de dos semanas (o meses) con metros, en vez de una gráfica con una barra de 0,2 sale una línea: «0.2 km esta semana. Con dos semanas remando verás aquí cómo cambian».
- **Tu perfil, menos texto:** la pista bajo el rótulo («Para tus zonas», «Para tus calorías»…) queda solo en Peso y Experiencia, donde el para qué no se adivina.
- **Las tarjetas de ayuda de cada pestaña ya no llevan icono:** repetía el de la pestaña abierta. Siguen saliendo solo las dos primeras visitas.
- **Tema claro a 7:1 (AAA):** el latón de los títulos pasa de `#7A5216` a `#6A4612` y el gris de ayuda de `#3F535E` a `#34464F`.

## 0.173.0 · 2026-12-17

UX/UI ronda 4, etapa 5: Cinzel solo en títulos cortos y fuera de la primera carga (UX4-20).

- **El nombre de la sesión de hoy pasa a Source Sans 3.** En Cinzel se partía a menudo en dos líneas («Remo libre contra 3 fantasmas») y era lo único con esa letra en la primera pantalla.
- **Las secciones plegables también** (las de Ajustes, Progreso y Héroe, como «Tu perfil» o «Talentos y senda»): son filas de una lista, no títulos de pantalla, y van en Source Sans 3 con el color del texto.
- Cinzel se queda en los títulos de pantalla, el nombre del héroe y el cierre de la sesión.
- **La primera carga baja unos 15 KB:** Cinzel ya no se descarga al abrir la app, solo cuando se pinta un título suyo. La prueba de rendimiento lo comprueba.

## 0.172.0 · 2026-12-17

UX/UI ronda 4, etapa 4: Héroe más corto (UX4-13 y UX4-16).

- **«Qué gano hoy» enseña una sola misión de hoy**, la que tiene «Hacer ahora». Las otras de hoy pasan al desplegable, que ahora se llama «Más misiones» (también guarda los logros) y dice cuántas quedan («2 de hoy · 4 de la semana»).
- **Tu camino enseña solo lo cercano:** el último hito que pasaste, «Estás aquí» y los dos siguientes. «Ver todo el camino, hasta el nivel 88» abre la línea entera.
- **En horizontal, la tarjeta del héroe y «Qué gano hoy» van juntos a la izquierda** y las pestañas arriba a la derecha. La columna ya no se queda fija: en 360 px de alto no cabía. Al bajar vuelve la cabecera compacta.
- En Tu bote, «Te faltan 575» pasa a «Faltan 575» y no se parte en varias líneas.
- Tu leyenda a 412 px baja de 3,1 a 2,3 pantallas, y en horizontal (792 × 360) de 6,2 a 3,9. Tu bote baja de 4,5 a 3,8 en horizontal y Tu mejora de 5,1 a 4,3.

## 0.171.0 · 2026-12-17

UX/UI ronda 4, etapa 3: Saga es el único estilo (Ander lo aprobó el 17 de diciembre).

- **Fuera el interruptor «Estilo Saga»** de Ajustes › Apariencia. Quien lo había apagado pasa a verlo como todos: azul noche, latón, Source Sans 3 y títulos en Cinzel. Héroe va siempre en tres pilares.
- **El alto contraste vuelve a ser negro y blanco.** Con Saga, el fondo, los bordes y el texto del alto contraste salían con los colores de Saga (fondo azul noche, bordes grises), porque sus tokens pisaban los del tema. Ahora ese tema usa sus propios colores, con bordes blancos, como antes de Saga.
- Los temas oscuro y claro no cambian: comparados píxel a píxel en las cinco pestañas a 360 px, en Entrenar, el resumen y el modo remo, salen iguales.
- **El CSS de la primera carga baja unos 680 bytes comprimido** (de 44,4 a 43,7 KB, con un tope de 45 KB). Los tokens de Saga pasan a los bloques de cada tema y se borran las reglas del estilo anterior que Saga pisaba (las franjas de color de Planes y el fondo blanco de la cabecera y la barra inferior en tema claro, entre otras).

## 0.170.0 · 2026-12-17

UX/UI ronda 4, etapa 2: la sesión, más fácil de leer de reojo.

- **Un reloj menos en la carrera del modo remo** (UX4-4). Arriba de la pista ya no salen a la vez el tiempo remado y lo que falta: solo «fin en 37:23». El tiempo del bloque sigue en grande a la derecha. Antes había tres relojes con la misma letra y se confundían.
- **La tarjeta del bloque, sin hueco abajo** (UX4-8). Si no hay aviso de rango, ya no deja 30 px vacíos.

## 0.169.0 · 2026-12-17

Recompensas: dos arreglos de la ronda 4 de UX (UX4-2 y UX4-3).

- **Ningún premio salta mientras remas.** Se quita el aviso verde «+1 Agilidad · 20 s por encima de 159 W», que salía también en el calentamiento de los fondos suaves y animaba a salirse del rango. El reto de atributo sigue diciendo qué hacer ahora; los puntos ganados se ven en el resumen.
- **El «Siguiente hito» de Héroe cuenta con la misma curva que la barra.** Con sesiones de antes del cambio de curva, la cabecera y el hito daban plazos distintos («≈ 2 sesiones» frente a «≈ 20 sesiones»). Ahora los dos usan la tabla de XP que rige a tu héroe.

## 0.168.0 · 2026-12-17

UX/UI ronda 4, etapa 1: limpieza con unslop-ui. Menos adornos, nada cambia de sitio.

- **Fuera las franjas de color en un solo lado.** Las tarjetas de watts y split ya no llevan la raya de arriba, el bloque de capacidad del resumen lleva un borde fino como las demás tarjetas, y las tarjetas de ayuda de cada pestaña pierden la raya azul.
- **Rótulos sin mayúsculas espaciadas:** «Hoy toca», «Para la próxima», «Siguiente hito · nivel 3», la dificultad de Planes, «Watts» en el modo remo y los rótulos de capítulo y de celebración se escriben como se leen.
- **Sin flecha al final de los enlaces de texto** («Hacer ahora», «Cambiar», «Planes › Programa», «Ver tu plan…», «Tripulación…»). En Progreso, la flecha de las insignias ya no se queda sola en una línea, y con una insignia dice «1 ganada».
- «Siguiente hito» y las barras de atributo van en un color liso, sin degradado. En Tu mejora, «Atributos» lleva solo «últimas 6 semanas».
- **Contraste:** en el tema claro, el número de «casi lo tienes» en Tu mejora no llegaba a 4,5:1 (4,26). Ahora pasa con 6,1:1.
- Las reglas que pedían letra de peso 800 piden 700, el más grueso que traen las letras: se ve igual.
- El CSS de la primera carga baja unos 180 bytes comprimido.

## 0.167.0 · 2026-12-08

Diálogos, etapa 3 (tercera parte): la hoja de resumen cabe en 1,5 pantallas (meta de D-5).

- **El esfuerzo, más corto.** La sugerencia del pulso pasa de una caja de 4 líneas a una sola («Según tu pulso: 7 · Duro (82 % del máx.)»), y su botón lleva un borde punteado. «Afinar de 1 a 10» va en la fila del título.
- **Un 7 marca «Duro», no «Muy duro».** Al afinar, el botón grande que se ilumina es el que tiene el mismo nombre que el valor fino.
- **La cita, en una fila**: «¿Cuándo remas la próxima? mañana, 19:00 Cambiar», con el calendario como icono.
- **Con una tarjeta de momento (subir de rango), Compartir va dentro de ella**, como en la pantalla épica. Ya no sale una caja aparte.
- Los datos de la capacidad van en una línea, y «Notas» y «Exportar o borrar» comparten la última fila.
- A 412 px, una sesión normal pasa de 1,51 a 1,24 pantallas (1,65 a 1,28 con pulso). A 360 px, de 1,71 a 1,42 (1,89 a 1,46 con pulso). Al subir de rango a 360 px queda en 1,56 (antes 1,99). Una prueba nueva lo vigila.

## 0.166.0 · 2026-12-08

Diálogos, etapa 3 (segunda parte): la hoja de resumen, más corta.

- **Tres bloques sobre el pliegue** (D-5): lo hecho con la mayor celebración, el esfuerzo y la XP en una línea (con el nivel y su barra) junto a «Para la próxima». La carrera, los retos de hoy y el detalle de la XP van plegados. A 360 px, la hoja de un jefe pasa de 3,2 a 2 pantallas, y la de una sesión normal de 3 a 2,25.
- **El jefe vencido, en 2 avisos** (D-13 y D-6): la pantalla épica, ahora con el botón Compartir dentro, y la voz con su nombre. Fuera la tarjeta aparte de compartir. Arriba del resumen queda una línea con lo ganado («¡Jefe vencido! Runa contra el draugr para tu bote»).
- **Una sola palabra «logros»** (D-4): «Lo que lograste» pasa a «Retos de hoy» (en el detalle), y lo que quedó cerca va a «Para la próxima».
- El bloque de capacidad pone sus tres datos en una fila.

## 0.165.0 · 2026-12-08

Diálogos, etapa 3 (primera parte): avisos más tranquilos.

- **El indicador «Baja la potencia / En rango» ya no parpadea** cerca del borde (C-20). Cambia al momento si te sales con margen (3 % o 5 W) y, si no, tras 3 s seguidos al otro lado. Antes podía cambiar hasta 10 veces en 20 s. El % en rango de la sesión se mide igual que antes.
- **«Batería anaeróbica al 20 %. Dosifica»** solo en pruebas y metas de distancia (C-8). En un VO2 o unos sprints, vaciarla es lo que se busca.
- **Un solo mensaje sobre la intensidad** (C-17). Si un día suave del plan sale a ritmo de series, el bloque de capacidad lo dice una vez («Hoy tocaba fondo y remaste a ritmo de series fuertes. Mañana, suave») y el de atributos no lo repite.
- «Tu plan se armó sin historial. ¿Lo ajusto?» ya no sale el día que la semana está completa ni dos días seguidos (D-15).
- Tienda (D-8): comprar ya equipa y lo dice una vez; elegir, equipar o quitar no lleva aviso, porque el botón ya muestra «En uso».

## 0.164.0 · 2026-12-08

Diálogos: retos de calidad en los días intensos (C-10 y C-11, propuesta del entrenador).

- **En un VO2, unos sprints o un umbral, el reto ya no pide más carga.** Fuera «Un sprint de 20 s por encima de X W, al final» y «Aguanta 2 min por encima de X W»: sumaban series fuera del plan y empujaban a salirse del rango. Ahora el reto es **series parejas**: que la última serie no baje más de un 10 % de la primera, con la sesión completa y en rango el 70 % o más. Da +5 de Agilidad en VO2 y sprints, y +5 de Fuerza en umbral. Cuenta desde hoy; lo anterior no cambia.
- El resumen lo dice primero («Series parejas: la última, solo un 3 % por debajo de la primera») y, si la última cayó, «Sal un poco más contenido en la primera». Ya no ofrece «Un sprint de 20 s al final ya cuenta».
- La cadencia estable ya la premia la Técnica (potencia pareja y cadencia estable en cada ventana de 30 s), así que no se duplica como reto.

## 0.163.0 · 2026-12-08

Diálogos, etapa 2: menos frases durante el entreno y en las primeras sesiones.

- **La racha se llama «N días siguiendo tu plan»** (decisión de Ander): cuenta los descansos respetados, y «3 días de racha» tras remar lunes y miércoles parecía un error. Ya no se dice cada día al empezar: solo en sus hitos (7, 14, 21, 30… días).
- **Antes de remar, dos frases**: el propósito y el primer bloque. Los fantasmas solo se nombran si hoy hay carrera. El jefe se dice al acabar el calentamiento, no al arrancar en frío; al elegir su prueba el aviso dice «Listo: hoy te enfrentas al draugr del muelle», y la tarjeta Hoy también lo nombra.
- El menú de abajo vuelve a medir sus palabras cuando la fuente llega tarde: con la red lenta, a 360 px se quedaba solo con iconos aunque las palabras cupieran (y hacía fallar una prueba en CI).
- Fuera «Tres cuartos de la sesión del plan. La misión Fiel al plan está cerca». La hazaña de tu clase se dice por voz solo al 50 %; el 100 % se celebra en el resumen.
- **Frases de clase: como mucho una cada 8 minutos**, solo en calma o en los descansos y alternando con los consejos de técnica (decisión de Ander). Nunca en VO2, sprints ni pruebas. Fuera los ánimos genéricos («¡Fuerte! Cada palada cuenta»).
- **Pruebas**: nada de «Aprieta» en el primer 60 %; después, una sola vez, «Mantén, el final se gana ahora», comparando con tu último 500 m.
- El FTP de perfil o estimado ya no se recalcula con un fondo («Calculé tu FTP» salía en fondos): solo tras una prueba de 2000 m o 20 min. Subirlo con lo que remas se sigue proponiendo en Hoy.
- **Récords**: la primera vez en una distancia es «Primera marca», no récord, y la voz nombra solo el principal («Nuevo récord en 2000 metros»), nunca «7 récords nuevos».
- La guía de la app se baja la primera vez que la abres: la primera carga pesa 2 KB menos.

## 0.162.0 · 2026-12-07

Diálogos, etapa 1: menos voz y en su sitio. En un fondo de 20 min la voz baja de 29 frases a 13.

- **Fin de sesión en 3 frases**: lo hecho («Sesión terminada. 4 punto 7 kilómetros»), una sola frase de juego y, lo último que se oye, «¿Qué tan duro se sintió?». La frase de juego dice lo más grande (jefe, rango, nivel, hazaña de tu clase, misión), como mucho 2 cosas y sin XP (la XP está en la hoja). Con un jefe vencido solo dice su nombre: «Jefe vencido: el draugr del muelle». Antes el nivel y el jefe se decían dos veces.
- «¿Sigues o terminas?» ya no se dice al acabar el plan o la meta: está en pantalla.
- **Rivales**: en metas de distancia y pruebas, como mucho un aviso por minuto que junta el adelanto y el puesto («Adelantaste a Kenji. Vas 2º de 4»), y calla si el parcial acaba de decir el puesto. Los adelantos ya no vibran ni hablan cada uno. En intervalos y remo libre, los rivales solo hablan fuera del trabajo, como aviso de juego.
- **Fondo, técnica y recuperación sin carrera**: el fantasma sigue en la pista como marcapasos, pero no habla, no hay puesto ni tambor de sprint, y la salida no dice «Salida fuerte 20 paladas». Ganarle no da XP ni misiones; ir en tu rango (80 % del tiempo, o a ±3 % de él sin rangos) da +2 de Agilidad, lo mismo que vencerlo.
- Los talentos de carrera ya no suenan ni salen en un aviso aparte: su cifra sale en la pista.
- **La consigna del bloque se oye entera**: el anuncio del bloque ya no corta ni lo cortan, y al acabar el calentamiento va en una frase: «Fin del calentamiento. Fondo a pulso controlado, 18 a 22 golpes por minuto…». Solo cortan la cuenta atrás y la seguridad.
- La batería anaeróbica pasa a la capa de correcciones (no suena con «Solo datos»), y «Estás bajando el ritmo» ya no sale después de la meta.
- El lector de pantalla solo lee la XP final, no cada número mientras cuenta.

## 0.161.0 · 2026-12-07

Diálogos, etapa 0: los fallos que encontró la auditoría de QA en la voz y los avisos.

- **La racha ya no empieza con descansos sin remar.** Al volver tras 22 días, la voz decía «Si cumples hoy, llevas 3 días de racha» porque el lunes y el martes de la semana nueva contaban como «descansos cumplidos». Ahora la racha empieza con una sesión remada; los descansos entre sesiones siguen contando.
- La hoja de resumen ya no enseña unos instantes el podio y los logros de la sesión anterior mientras calcula los de esta.
- **Cumplida la meta, la carrera calla**: con el diálogo de fin abierto ya no suenan «Adelantaste a…» ni «Vas N metros adelante de tu fantasma» (los fantasmas se paran en la meta y tú sigues remando).
- El puesto al llegar nombra al rival que va justo delante, el mismo que el diálogo de fin (antes la voz decía «1 metros atrás de Silas» y el diálogo «24 m atrás de Kenji»).
- El sprint final es el último 20 % de la meta, hasta 250 m: en una 500 m, los últimos 100 m (antes sonaba a la mitad).
- Textos: «Venciste al draugr» (no «a El draugr»), «Mejora real» sin repetir el título, «1 metro», «un minuto más», «Calentamiento. Ritmo libre…» con mayúscula, y la voz ya no lee la clase entre paréntesis («Tess Marlow (Pirata)»). Con cadencia y sin rango, la voz dice «18 a 22 golpes por minuto» en vez de «ritmo libre, a 18 a 22…».
- Una prueba corta a tope (500 m, 1000 m) con pulso ya tiene su esfuerzo estimado: cuenta el pico de pulso (desde el 85 % del máximo), porque en 2 minutos la media no llega a subir.
- La bienvenida se cierra con el plan ya armado: la tarjeta Hoy sale directamente con lo que toca, sin cambiar 3 veces en 3 segundos.
- Pruebas nuevas (`dialogos.spec.mjs`): el orden y el número de frases al terminar y en un fondo, el sprint final de una 500 m, la voz tras la meta, el puesto y el podio de una carrera tras otra.

## 0.160.0 · 2026-12-05

Diseño responsivo y la marca de la pestaña elegida en el menú.

- **En un teléfono de 360 px (como el de Ander) el menú de abajo había perdido las palabras** y solo enseñaba iconos, aunque «Entrenar» o «Progreso» cabían de sobra. Ahora se mide cada palabra: se ven siempre que caben y, solo si no caben (letra del sistema muy grande), se quedan los iconos.
- **La píldora de la pestaña elegida va centrada en su icono.** Antes estaba fija a 8 px del borde y se descolocaba con el icono grande, en el riel lateral del horizontal y con la letra grande.
- En horizontal con la letra grande, las palabras del riel se salían por los lados y se montaban sobre el icono de abajo: ahora el riel se queda con los iconos.
- **Tableta en horizontal y escritorio (desde 1000 px de ancho): el menú pasa a un riel a la izquierda**, como en el teléfono en horizontal. Antes cada pestaña medía hasta 384 px de ancho y la marca quedaba lejos del contenido.
- Si algún enlace pidiera una pantalla que no existe, la app va a Entrenar en lugar de dejar el menú sin ninguna pestaña marcada.
- Pruebas nuevas: la marca va en una sola pestaña, la de la pantalla que se ve, al tocar, con el teclado, por enlaces, con Atrás, al recargar y al girar; y de 360 a 1920 px ninguna pantalla se desborda.

## 0.159.0 · 2026-12-01

- Celebración, etapa 2: lo grande del resumen (subir de rango, jefe, Legendario, nivel 90) va arriba de todo, antes de «¿Qué tan duro se sintió?». Ya no hay que bajar para verlo.
- El cofre de medio rango (niveles 15, 25 … 85) es un cofre: sale cerrado arriba del resumen y se abre con un toque, con sus 100 monedas. Con movimiento reducido solo cambia de cerrado a abierto.

## 0.158.0 · 2026-12-01

Cuatro niveles de celebración (R3-7 de la ronda 3, etapa 1). Antes, un jefe, un cofre y una diaria se celebraban igual, con el mismo confeti. Ahora cada premio tiene su nivel, y el resumen lo presenta según ese nivel.

- **Constante** (XP, monedas, misiones, descansos, una estrella suelta): la línea de XP de siempre.
- **Hito** (subir de nivel, cofre, logro, maestría, escalera de fuerza, ganarle a tu yo pasado, cada 5 estrellas): una tarjeta corta debajo de la XP y una vibración breve.
- **Momento** (subir de rango, la hazaña de tu clase, una mejora real): una tarjeta grande arriba del resumen, con el retrato de tu rango nuevo o la pieza que ganas.
- **Épico** (jefe vencido, Legendario, nivel 90): una pantalla encima del resumen, con la pieza ganada, voz y confeti, que se cierra con «Seguir».
- **El confeti solo sale con lo épico.** Crear tu héroe, comprar un paisaje o una pieza, armar un plan, subir en la tripulación o ganar una carrera ya no lo lanzan: dan un aviso y una vibración corta. Con el movimiento reducido no hay confeti ni animaciones grandes.
- La primera carga ya no baja el código del confeti.

## 0.157.0 · 2026-12-01

Remar sin premios en pantalla (UX3-3 de la ronda 3).

- **Mientras remas, Entrenar ya no enseña «Lo que llevas hoy» ni sus puntos por atributo.** Los ves en el resumen al terminar, como pidió el hilo de recompensas: ningún premio salta durante la sesión.
- **El reto de atributo sigue**, porque dice qué hacer ahora. Ya no lleva el borde discontinuo dorado, y solo se resalta cuando pide atención.
- Es parte del estilo Saga. Si lo apagas, Entrenar se ve como antes.
- Los botones de esfuerzo (UX3-2) ya caben en una línea desde que van en dos filas (3 + 2); se comprobó también con la letra de Saga.

## 0.156.0 · 2026-12-01

El estilo Saga viene encendido por defecto (Ander lo eligió el 30 de noviembre).

- **Saga es ahora el estilo normal:** azul noche, latón, Source Sans 3 para el texto y Cinzel en los títulos. Héroe va en tres pilares con «Qué gano hoy» arriba.
- **Para volver al estilo anterior**, se apaga en Ajustes › Apariencia › «Estilo Saga». Quien lo apague lo mantiene apagado.
- **Al terminar la bienvenida, Entrenar se abre enseguida.** Antes se abría cuando terminaba de armarse el plan, así que si tocabas otra pestaña en ese rato te devolvía a Entrenar. Era también lo que hacía fallar de vez en cuando varias pruebas con la suite cargada.
- En el modo remo, el nombre del bloque tiene un poco más de interlineado. Con Source Sans 3 se pasaba 2 px de su caja y se veía cortado.
- **Pruebas:**
  - Las capturas de referencia se renuevan.
  - `saga.spec`, `heroe-saga`, `heroe-corto`, `sendas` y `accesibilidad` parten de Saga encendido.
  - `heroe-corto` mide Tu mejora en lugar de Misiones y Ficha: 1,71 pantallas.
- **Peso de la primera carga:** las cuatro letras de Saga (unos 62 KB) entran en ella. Sube de 486 a 546 KB en local (561 KB en el CI, que baja también los dos pesos de Barlow Condensed) y de 69 a 73 archivos. El tope pasa a 575 KB y 75 archivos, y las letras tienen un tope propio de 100 KB. Todas usan `font-display: swap` y ninguna se precarga.
  - **Deuda:** con 546 de 560 KB queda poco margen. Lo siguiente es cargar Cinzel (solo títulos) después del primer pintado, o recortarla a las letras que usan los títulos.

## 0.155.0 · 2026-11-30

Ajustes con el estilo Saga y la navegación con letra grande (cierre de la etapa R3-5 de la ronda 3).

- **Con la letra del sistema muy grande, la navegación de abajo ya no se sale de la pantalla.** Antes, al 200 %, «Ajustes» quedaba fuera y no se podía tocar. Ahora las cinco pestañas comparten el ancho. Si la palabra no cabe, queda el icono más grande y la palabra pasa a ser solo para el lector de pantalla. Con la letra normal se ve igual que antes. Vale con Saga y sin Saga.
- **Ajustes con Saga:** la tarjeta de la tripulación lleva el mismo borde de latón que las de Planes y Progreso. Ajustes ya seguía el estilo, y el perfil solo se abre solo si le faltan datos.
- `letra.spec.mjs`: la prueba de la letra al 200 % deja de estar en espera. Comprueba que ninguna pantalla se sale a lo ancho y que las cinco pestañas siguen dentro de la pantalla con al menos 44 px.
- `saga.spec.mjs`: las cinco pestañas con Saga pasan axe también en alto contraste.

## 0.154.0 · 2026-11-30

Progreso con el estilo Saga (segunda parte de la etapa R3-5 de la ronda 3). Si no enciendes Saga, no cambia nada.

- **Las tarjetas de Progreso llevan el mismo borde fino de latón que Planes.** Son las de la semana, el héroe, «Cómo has mejorado» y los récords.
- **La tarjeta del héroe deja la etiqueta «XP · 8 semanas»**, que la barra ya dice en su nombre accesible. Así el nivel y el rango tienen más sitio.
- **La tarjeta del héroe lleva a Héroe › Tu mejora**, y el enlace de las insignias dice «Héroe › Tu mejora ›».
- `saga.spec.mjs`: con Saga, Progreso no baja de 14 px y pasa axe en los tres temas, con todas las secciones abiertas.

## 0.153.0 · 2026-11-30

Planes con el estilo Saga (primera parte de la etapa R3-5 de la ronda 3). Si no enciendes Saga, no cambia nada.

- **Los tipos de entrenamiento se envuelven en dos filas.** Antes la fila se cortaba a la derecha («Fuerza y potencia · Ritmo · Distancia · P…») y no había pista de que se desplazaba.
- **Las tarjetas de Planes son todas iguales.** Ya no llevan barra lateral de color. La dificultad va en una pastilla con su punto de color (Suave, Media, Exigente).
- **«Entrenar» en cada tarjeta es un botón de borde**, para que no haya tres botones llenos seguidos.
- **Con Saga, la letra más chica de la app pasa de 13 a 14 px**, también en los `<small>` sin estilo propio. «+ Nuevo» ya no se parte en dos líneas.
- `saga.spec.mjs`: con Saga, Planes no corta los tipos, no baja de 14 px y pasa axe en Entrenamientos y Programa con los tres temas.

## 0.152.0 · 2026-11-30

Héroe en tres pilares con el estilo Saga (etapa R3-4 de la ronda 3). Si no enciendes Saga, Héroe se ve igual.

- **«Qué gano hoy» arriba de todo.** Con Saga, las misiones de hoy van en una tira corta debajo de la cabecera, con un solo «Hacer ahora». Lo de la semana y los logros quedan plegados en «Esta semana y logros», con cuántas te faltan.
- **Tres pestañas en lugar de cuatro: Tu leyenda, Tu bote y Tu mejora.** Tu leyenda es el Camino, y ahora también trae el capítulo y su jefe. Tu bote es la tienda (su sección de piezas pasa a llamarse «Piezas»). Tu mejora es la Ficha, y ahora también trae tu puesto en la tripulación.
- **Cabecera más corta**, con el retrato a 48 px y el nivel como única cifra grande.
- Prueba nueva `heroe-saga.spec.mjs` (@diseno): con Saga se ven la tira y los tres pilares, y al apagarlo vuelven las cuatro pestañas. Además, los tres pilares pasan axe en los temas oscuro, claro y alto contraste.

## 0.151.0 · 2026-11-30

El segundo año del juego (R3-1, R3-10 y R3-13 de la ronda 3). Rige desde el 1 de diciembre; lo de antes no cambia.

- **Estrellas de leyenda después del nivel 90.** Antes, quien remaba 4 días llegaba al 90 en poco más de un año y después no subía nada. Ahora cada 7 000 XP (unas 5 o 6 sesiones) ganas una estrella, y cada 5 estrellas, 150 monedas. No dan ventaja en las carreras. La barra de Héroe, la línea de nivel y el resumen muestran tus estrellas y cuánto falta para la siguiente.
- **Cada senda sube sus propios grados.** Las mejoras 3, 4 y la maestría tienen grados distintos en cada senda, así que el árbol entero cuesta 30 puntos, los del nivel 90. Antes se llenaba hacia el nivel 54 y sobraban 12 puntos. Lo que ya aprendiste vale para las dos sendas y cambiar de senda sigue siendo gratis. Si tu senda está completa, Héroe te dice que repartas los puntos en la otra.
- En el resumen, los logros sin monedas ya no muestran «0».
- Por dentro: una prueba vigila que con 4 días de plan al menos el 15 % de las sesiones del segundo año suban algo.

## 0.150.0 · 2026-11-30

Los watts arriba mientras remas (etapa R3-3 de la ronda 3).

- **Con el teléfono en vertical y la sesión en marcha, los watts van arriba del todo y en grande.** Antes empezaban a más de una pantalla de distancia, debajo de la carrera; ahora quedan justo debajo del bloque actual (en el Pixel 7, del px 1.016 al 358). Después vienen el split, el pulso, los golpes, la distancia y el tiempo, y la barra de acción.
- La carrera baja después de la barra de acción, y sigue a un toque en el modo remo (vista Carrera). Las gráficas van al final.
- En horizontal, antes de empezar y con la remadora conectada sin sesión, Entrenar se ve igual que antes.
- `rendimiento.spec.mjs`: la prueba de 2 h mira la gráfica en vivo pegándola al borde de abajo, para que la carrera quede fuera de la vista con el orden nuevo.

## 0.149.0 · 2026-11-30

Estilo Saga, detrás de un interruptor (etapa R3-2 de la ronda 3). Si no lo enciendes, no cambia nada.

- **Ajustes › Apariencia › «Estilo nuevo: Saga (en pruebas)».** Viene apagado. Encendido, la app pasa a azul noche y latón, el texto a Source Sans 3 y los títulos (secciones, la sesión de hoy, el nombre del héroe) a Cinzel, la letra romana del logotipo. Los números siguen en Barlow Condensed.
- Por ahora cambian los colores, la letra, el botón principal (latón con brillo), la cabecera y la navegación. Cada pantalla se irá pasando al estilo en su propia etapa: primero la sesión, luego Héroe.
- Funciona con los temas oscuro y claro. El alto contraste conserva sus colores y solo cambia la letra. El texto tenue llega a 7:1 en los dos temas.
- Las fuentes nuevas (Cinzel 700 y Source Sans 3 400, 600 y 700, licencia OFL, unos 62 KB) van en `assets/fuentes/` para que la app funcione sin conexión, y solo se descargan si el estilo está encendido.
- Prueba nueva `saga.spec.mjs` (@diseno): el interruptor viene apagado, se recuerda al volver a abrir, y con Saga las cinco pestañas pasan axe en los temas oscuro y claro.

## 0.148.0 · 2026-11-29

Base del rediseño (etapas R3-0 y R3-1 de la ronda 3). Solo cambia una línea de Progreso: el resto se ve igual.

- **En Progreso, «Tus insignias (3 ganadas) están en Héroe › Ficha ›» se lee de corrido.** Antes el contador partía la frase en tres columnas.
- **La letra sigue el tamaño que eliges en el navegador.** Los tamaños de letra pasan de px a rem: con la letra al 200 %, los textos crecen al doble. Una prueba nueva (`letra.spec.mjs`) lo comprueba. Las cifras grandes del modo remo siguen ajustándose al alto de la pantalla. Con la letra muy grande, la navegación de abajo y algunas tarjetas aún se salen a lo ancho; se arregla con los componentes del estilo nuevo (R3-2).
- **Ninguna regla de estilos lleva ya un color escrito a mano.** Los 198 colores sueltos de `estilos.css` pasan a 58 colores primitivos (`--c-*`) y las transparencias a `color-mix`. Los temas siguen definiéndose en sus bloques `:root`. Es la base para aplicar el estilo Saga cambiando solo tokens. Comparado con capturas de página completa en los tres temas, solo cambian la línea de insignias y ±4 de color en un degradado de Héroe.
## 0.147.2 · 2026-11-29

Una red de pruebas para el rediseño (QA-1 de la ronda 3). No cambia nada de lo que ves.

- Las pruebas end to end ya no buscan los botones y pantallas por su `id` en cada archivo: usan nombres («empezar», «hoja del resumen», «pestaña Héroe») que se definen en un solo sitio (`pruebas/e2e/pantallas.mjs`). Cuando el rediseño cambie el marcado, se arregla ahí, y una prueba avisa en un segundo si un `id` desaparece.
- Las pruebas llevan etiquetas: **@humo** (8 recorridos de lo que no puede fallar: bienvenida, remar y guardar, recuperar una sesión, respaldo, sin conexión, reto, modo remo de pie y en horizontal; `npm run test:humo`, unos 3 min), **@diseno** (medidas y capturas, que cambian a propósito en cada etapa del rediseño) y **@lento** (las de más de un minuto, que ahora van en su propio trabajo del CI y no cargan una de las mitades).
- Capturas de referencia nuevas: Hoy, Planes, Héroe, Progreso y Ajustes en los temas oscuro, claro y contraste, al tamaño de tu teléfono (360 × 792).
- Las pruebas que miden dónde queda algo esperan a que termine la animación antes de medir. Una fallaba a veces midiendo el resumen a medio abrir.

## 0.147.1 · 2026-11-29

`main` otra vez en verde. No cambia nada de lo que ves.

- La prueba «ganarle a un reto» se cortaba a los 150 s en el CI (también al reintentar): rema 200 s simulados con la carrera pintando. Ahora corre con «Ahorro de batería» (la carrera a 30 cuadros/s, de 1,8 a 1,3 min en local) y con 240 s de tope.
- La prueba «Empezar al dar la primera palada» fallaba a veces: el reloj simulado seguía corriendo solo y, con el CI cargado, la remadora demo mandaba su primera palada antes de leer «Rema y empieza solo». Ahora el reloj se para antes y solo avanza cuando la prueba lo pide.

## 0.147.0 · 2026-11-26

Capturas de referencia (etapa I-5 de la ronda 2). No cambia nada de lo que ves.

- Una prueba nueva compara 12 capturas con las de referencia: Hoy, el detalle de una sesión, Planes, Héroe, Progreso, Ajustes, la hoja de compartir (arriba y con sus botones), la imagen para compartir en 4:5, 9:16 y 1:1, y el modo remo en la vista Carrera de pie y con los números en horizontal (792 × 360), donde más se ha roto el diseño. Un cambio visual que no se buscaba (una orilla, un nombre que se corta, un botón fuera de sitio) hace fallar la prueba. Uno buscado se revisa mirando la diferencia y se acepta con `npx playwright test capturas --update-snapshots`.
- Para que salgan iguales en cualquier máquina: reloj fijo, azar con semilla, una sesión fija en el historial y la letra del sistema cambiada por Roboto (la de Android), en la página y en los lienzos.
- Aun así, en el CI la letra sale con otro suavizado (2–3 % de píxeles distintos, solo en los textos). El CI compara con sus propias capturas (`*-ci.png`), que saca el flujo «Actualizar capturas» al poner esa etiqueta en el PR: las sube a la rama y quita la etiqueta. Si una captura no coincide, el resumen del CI dice dónde (`tools/diferencias-capturas.mjs`).
- Dos pruebas que dependían del día (el jefe 1 en la colección y el camino del vikingo) fijan ahora el reloj.

## 0.146.0 · 2026-11-26

Cobertura de unitarias y e2e juntas (etapa I-6 de la ronda 2). No cambia nada de lo que ves.

- El CI junta la cobertura de las pruebas unitarias con la de las e2e (la de V8 de cada página, convertida a lcov por `tools/cobertura-e2e.mjs`). El resumen ya incluye `pantallas/`, que antes quedaba fuera, y también los archivos que nadie carga, en 0.
- Con todas las pruebas: 92 % de las líneas y 90 % de las funciones de los 78 archivos de `src/`. Lo menos cubierto: el editor de planes (31 % de las líneas), la ayuda (51 %) y Planes (67 %).

## 0.145.0 · 2026-11-26

Sin tirones al empezar a remar (etapa I-4 de la ronda 2).

- **Al empezar a remar, la pantalla ya no se congela medio segundo.** Las imágenes de la carrera (paisaje, orilla, remeros) se preparaban la primera vez que se pintaban, en el mismo hilo que la pantalla: con un teléfono de gama media, una pausa de unos 500 ms justo al pulsar Empezar. Ahora se preparan antes y aparte, y la pausa más larga en los primeros 30 s queda en unos 100 ms.
- Al abrir la app, cuando está quieta, ya se dejan listas las imágenes del paisaje que elegiste y de tu remero.
- Guardar la sesión terminada se carga al terminarla, no al abrir la app: la primera carga baja 4 KB.

## 0.144.0 · 2026-11-26

Base de datos v4 (etapa I-3 de la ronda 2). No cambia nada de lo que ves.

- **Los intervalos de la banda de pulso (RR) van aparte.** Antes iban dentro de cada sesión de la lista que la app lee al abrir: con banda, unos 17 KB por sesión de 30 min, unos 10 MB con 600 sesiones. Ahora van en su propio almacén y la lista pesa lo mismo con banda que sin ella. El detalle de la sesión y el respaldo los siguen trayendo.
- Una sesión que se recupera después de que la app se cerró ya no pierde sus RR.
- Cada sesión tiene un identificador propio (`uid`), que viaja en el respaldo. Al restaurar, una sesión que ya tienes se reconoce también por ese identificador, no solo por su hora de inicio.
- El esfuerzo según el pulso se guarda junto con la sesión, no en una escritura aparte.
- Si la app se cierra justo después de guardar una sesión con un objeto de la tienda, el objeto se descuenta al volver a abrirla, y nunca dos veces.
- Al abrir la app se migra la base una sola vez. Si algo falla, la base queda como estaba.

## 0.143.0 · 2026-11-26

Respaldo sin cargar todo (etapa I-2 de la ronda 2).

- **El respaldo ya no carga todo tu historial en memoria.** Las sesiones van de 5 en 5 de la base al archivo comprimido. Con 600 sesiones de 30 min, la memoria que ocupa baja de 59 MB (con picos de 135 MB) a 3 MB (con picos de 14 MB). En teléfonos con poca memoria, la app ya no se cierra a mitad del respaldo.
- Al restaurar, se compara solo la fecha de lo que ya tienes, sin cargar sus muestras. Si algo falla, sigue sin quedar nada a medias.
- El aviso de Progreso dice cuántas sesiones tienes sin respaldo: «Tienes 12 sesiones sin respaldo: el último fue hace 9 días». Si no hay sesiones nuevas desde el último respaldo, no sale.

## 0.142.0 · 2026-11-26

Pruebas de la capa de datos (etapa I-1 de la ronda 2). No cambia nada de lo que ves.

- La base local (IndexedDB) y el historial tienen pruebas en Node con una base falsa: la migración de la v2 a la v3, las transacciones que fallan o se abortan (como con el disco lleno), la caché del historial y guardar, actualizar y borrar sesiones. Cobertura de funciones de `db.js` y `historial.js`: de 0 % a más del 90 %, con un piso de 80 % en el CI.
- Cuando falla una escritura, el error que se informa es el de la petición que falló, no uno genérico.

## 0.141.0 · 2026-11-26

Adherencia (etapa E-5 de la ronda 2).

- **Un plan a la medida de lo que remas.** Si 2 semanas seguidas cumples menos del 60 % de tu plan y remas menos días de los que pide, Hoy te lo dice una sola vez: «Remas unas 2,5 veces por semana. ¿Paso tu plan a 3 días? Mantienes la sesión clave y quitas un fondo.» Baja un día cada vez, y si dices que no, no vuelve a preguntar en ese plan.
- **Tus rangos suben aunque no marques el esfuerzo.** Antes solo subían si marcabas un esfuerzo de 6 o menos. Ahora, sin esfuerzo marcado, también suben cuando tus dos últimas sesiones fuertes fueron sobradas y el pulso medio del trabajo quedó por debajo del 85 % de tu máximo. Si marcas tu esfuerzo, manda el tuyo.

## 0.140.0 · 2026-11-26

Prevención y habilidades (etapa E-4 de la ronda 2). Las reglas nuevas de la Furia y el Zanshin rigen para las carreras desde hoy; las anteriores no cambian.

- **Piernas cansadas ahora decide algo.** Si tu última sesión terminó con el empuje por palada un 10 % más bajo y fue hace menos de 36 h, tu estado pasa como mínimo a «Listo» con ese motivo, y la próxima sesión de fuerza o sprints (si toca en los próximos 2 días) pasa a un fondo de 30 min.
- **Molestia de espalda 2 días o más en una semana:** durante los 7 días siguientes a la última, las sesiones de fuerza a cadencia baja y los sprints con resistencia alta pasan a fondos de 30 min. Antes solo se quitaba la sesión dura de ese día.
- **Nueva zona de molestia: costillas**, con su consejo: menos volumen y menos resistencia, y si duele al respirar hondo, consultar a un profesional.
- **Furia del berserker:** pide entre 24 y 30 paladas/min (a 18–20, tanta fuerza por palada carga la espalda) y descansa si esta semana marcaste molestia de espalda. En su lugar va el Timonel.
- **Zanshin:** en los últimos 250 m ya puedes subir la cadencia para el final. Solo pide que no baje y que los vatios no caigan más de un 10 %.

## 0.139.0 · 2026-11-26

Generador de planes por objetivo (etapa E-3 de la ronda 2). Los cambios llegan a los planes que armes desde ahora. Lo ya remado no cambia.

- **Ningún fondo de menos de 25 min.** Antes, quien empezaba con 2 o 3 días tenía fondos de 15–20 min, que casi no entrenan. Si pusiste un tope de minutos por sesión, se respeta.
- **Con 2 días a la semana, como mucho una sesión dura.** La otra es un fondo. En «Potencia» ese fondo trae 4 × 1 min con más fuerza por palada (18–20 paladas por minuto).
- **La prueba de mitad cae en la semana de descarga** y ocupa el lugar de la sesión dura, así no llegas cansado. La primera semana con intensidad nunca es de descarga ni de prueba.
- **El umbral sube en pasos más finos** (3 × 8, 3 × 9, 3 × 10… hasta 1 × 30), y quien entrena mucho alterna el VO₂ con series 30/15.
- **Si no tienes sesiones guardadas, la primera semana trae 12 min a tu ritmo fuerte** dentro de un fondo, para calibrar tu FTP desde el principio.
- Las series de calorías por encima del umbral cuentan como sesión dura.
- Las semanas del plan ya no se desfasan un día con el cambio de horario de verano.
- El generador de planes se carga solo al armar o rehacer un plan: la primera carga baja unos 5 KB.

## 0.138.0 · 2026-11-26

Plan de meta (etapa E-2 de la ronda 2). Las zonas nuevas y la prueba con calentamiento llegan a los planes de meta que armes desde ahora. Lo ya remado no cambia.

- **Zonas en % de tu potencia, no en segundos fijos.** El fondo va al 62–68 %, el firme al 82–88 % y el umbral al 94–100 %, y se pasan a split con la ley del cubo. Antes, quien rema un 2000 m en 10:40 hacía el «fondo» al 82 % y el «firme» al 97 % (un umbral que no contaba como sesión dura). Ahora el fondo queda en ~65 % para todos, y cada sesión se clasifica según lo que de verdad pide.
- **La prueba del plan ya no arranca en frío.** Son 10 min de calentamiento progresivo, 3 arranques y 3 min suaves antes de la prueba. Los primeros 500 m van a 1–2 s del split de tu meta, para no quemarte en la salida. La marca sale del mejor tramo, así que el calentamiento no cuenta.
- **Tras la prueba de mitad, las zonas que quedan salen de tu marca real**, no del split de partida, y los rangos vuelven al 100 %.
- **«Bajé (o subí) tus rangos un 3 %» ahora también cambia los splits** de los planes de meta. Antes solo cambiaba los watts.
- Las metas de 5 y 10 km sacan su 2000 m equivalente de tu curva potencia–duración. Si no la hay, de la ley de Paul.
- En horizontal, el reto de atributos mientras remas ya no aprieta su texto en una columna de 68 px: los puntos van debajo y Entrenar queda en 2,2 pantallas, también con el reto abierto.

## 0.137.0 · 2026-11-26

Calibración honesta (etapa E-1 de la ronda 2). No cambia la XP ni las monedas de lo ya remado.

- **Un fondo suave ya no baja el FTP de tu perfil.** Antes, la primera sesión que sugiere la app (un fondo suave) dejaba el FTP en ~60 % del real: las zonas de fondo quedaban demasiado lentas y cada fondo contaba como una sesión dura. Ahora solo lo ajusta una sesión exigente: esfuerzo de 7 o más (sentido o por pulso), pulso medio de 85 % o más del máximo, o watts por encima de tu FTP.
- **El FTP estimado sube con la mediana de tus 3 mejores sesiones**, no con un solo día bueno o un dato raro de la consola.
- **Solo cuentan como marca los tramos a tope.** El 2000 m o el 5000 m de dentro de un fondo ya no es «tu marca» en Detalle, Hoy, el asistente de metas ni el ritmo con que se arma un plan. Cuenta una prueba o un tramo parejo, suelto y al 95 % de lo que aguantas según tu curva. Sin marca, la predicción sale del modelo. En el historial de prueba, el error de las predicciones baja de 1,3 % a 1,1 %.
- La app rehace una vez el resumen guardado de cada sesión para saber qué tramos fueron a tope.

## 0.136.0 · 2026-11-26

Economía, colección e insignias (etapa 12 de la ronda 2). Los cambios que tocan monedas o atributos cuentan desde el 28 de noviembre; lo remado antes no cambia.

- **Monedas mejor repartidas.** Los logros de las primeras semanas (Primera travesía, Primera misión, Gran travesía y Cruzar el Canal) pagan la mitad. La sesión ya paga un 25 % más desde el 27 de noviembre, porque las monedas salen de la XP que ves. En la 0.133.0 dijimos que las monedas no cambiaban, y no era así. Con 4 días de plan, las 12 primeras semanas dan el 14,5 % de las monedas de 2 años (la auditoría medía el 23 %).
- **Velas de color, solo aspecto y a mitad de precio** (de 200 a 1 250). Antes daban la misma ventaja que las velas de tu clase. En la tienda hay una sola sección «Velas»: primero las de tu clase, que sí dan ventaja, y después las de color.
- **Los atributos también suben remando libre.** Volver a remar tras 1 o 2 días de descanso suma Recuperación (+3). Una sesión libre de 20 min o más suma Voluntad (+3). Cada fantasma que vences suma Agilidad (+2), y ganar en Alta mar suma Fuerza (+3). Con 4 sesiones libres por semana, ningún atributo se queda en 0 (antes eran 4).
- **Una sola vitrina de insignias** en Héroe › Ficha, con dos filas: las de la historia y las de entrenamiento. Progreso solo enlaza a ella.
- Progreso › Tu constancia cuenta cuántas ventajas de un solo uso compras y cuántas usas, para saber cuáles sobran.

## 0.135.0 · 2026-11-26

El teléfono en el soporte (etapa 11 de la ronda 2).

- **En horizontal, la barra de Empezar, Terminar y Pausar va en una columna a la derecha.** Ya no tapa botones abajo, como «Solo tengo 15 min». Mientras remas se quita la cabecera y Entrenar pasa a dos columnas: la carrera, el bloque y el plan a la izquierda, y los números a la derecha. En 792 × 360, el área útil sube del 58 % al 75 % y Entrenar mide 2,1 pantallas (antes 4).
- **Héroe en horizontal:** la tarjeta queda fija a la izquierda y las pestañas a la derecha.
- **Modo remo:** el botón «Vista» dice qué vista ves (Números, Uno, Gráfica, Carrera). Si lo mantienes pulsado, se abren todas para ir directo a una. Las casillas de la derecha llenan el hueco que quedaba debajo, con cifras más grandes. Con el modo remo abierto, la página de debajo ya no se desplaza.
- La gráfica del plan va debajo de la barra de acción, con su leyenda pegada: la barra ya no la parte en dos.
- Tema claro: el verde de «vas por delante» del fantasma se oscurece y llega a 7:1 en el modo remo.

## 0.134.0 · 2026-11-26

Planes y Programa (etapa 10 de la ronda 2).

- **Un solo filtro en Planes:** «Por tipo» o «Por atributo». Antes había dos filtros que se pisaban: «Quiero subir: cualquier atributo» y, a la vez, un tipo elegido. Por atributo empieza por tu atributo más bajo. «Potencia» se llama ahora «Fuerza y potencia».
- **Programa cabe en menos de dos pantallas** (antes 3,4). Arriba solo van hoy y esta semana. «Cómo sube tu plan y lo que sigue» y el calendario van plegados, y los días del calendario miden 44 px también a 360 de ancho.
- **Un solo patrón de nombres** en los planes nuevos: «Fondo 30 min · suave», «Fondo 25 min · pulso suave». Los planes que ya tienes conservan sus nombres, porque identifican tus sesiones y récords.
- **Ajustes pide los días una sola vez:** marcas tus días (L–D), y de ahí sale cuántos por semana. Los botones de los días y el enlace a Programa miden 44 px.
- La vista Programa, el editor de entrenamientos y el diálogo de compartir se cargan al abrirlos. La primera carga baja de 378 a 368 KB de JS.

## 0.133.0 · 2026-11-26

Del mes 7 en adelante (etapa 9 de la ronda 2).

- **La curva se calibra a 3 sesiones por semana** (decisión de Ander). Desde el 27 de noviembre, la XP que ganas rinde un 25 % más. Con 3 días de plan llegas al nivel 90 en unos 17 meses, lo que antes tardaba quien remaba 4. Con 4 días tardas unos 14. Nadie pierde ni gana nivel por el cambio: lo remado antes cuenta igual. Las monedas no cambian.
- **Cofre de medio rango.** En los niveles 15, 25, 35… 85, 100 monedas y su línea en el resumen. En el Camino aparecen como hitos, así el siguiente casi siempre está a unas pocas sesiones.
- **Más escalones en las metas largas.** 750, 1,750, 2,000, 3,500, 4,000 y 5,000 km; 75, 150, 200, 300, 350 y 400 sesiones; 15, 30, 40, 52, 78 y 104 semanas seguidas; y los niveles 50 y 70. Quien ya cumplía alguno lo cobra en su siguiente sesión.
- En la simulación de 2 años con plan de 4 días, los premios grandes por sesión desde la semana 27 pasan de 0,06 a 0,12.

## 0.132.0 · 2026-11-25

Héroe más corto (etapa 8 de la ronda 2).

- **Misiones cabe en dos pantallas** (antes, más de tres). La historia del capítulo va plegada junto a su nombre; con el capítulo que se abre por nivel, el requisito ya no se repite arriba del jefe; un solo «Hacer ahora», en la primera misión pendiente; de cada serie de logros (km, sesiones, nivel, semanas seguidas) solo la próxima meta, y los demás logros y los completados en un solo desplegable.
- **La Ficha cabe en dos pantallas.** Los atributos van plegados y solo se abre el que te conviene subir, con el porqué dentro.
- **Al bajar, el héroe queda arriba en una línea** (retrato, nombre, nivel y XP) junto a las pestañas.
- **Sin nombre, tu héroe se llama como su clase** y la línea de abajo dice solo el rango, sin repetirla. El ejemplo de nombre cambia con la clase que eliges.
- **La tienda dice cuánto te falta.** En lugar de un «Comprar» apagado, «Te faltan 120 monedas»; y lo que se gana de otra forma dice cómo: «Desde el nivel 20», «Vence al jefe 3», «Con tu hazaña».
- Los consejos de cada pestaña salen las dos primeras veces y después se van solos (siguen en Ajustes › Ayuda).

## 0.131.0 · 2026-11-25

Arreglos rápidos del juego (etapa 7 de la ronda 2).

- **La diaria de los días de plan ya no se cumple sola.** Pedía 15 o 20 min parejos, y en una sesión de 45 los hace casi cualquiera: se cumplía todos los días. Desde el 26 de noviembre, cuando ya remaste esa sesión 3 veces o más en las últimas 4 semanas, pide el % de la sesión con la potencia pareja que sueles hacer en ella, o, en días con rango, mantenerte en tu rango como sueles. La meta sale de tu historial: la cumples unas 2 de cada 3 veces. Las pruebas del plan no cambian.
- **Los paisajes con filtro cuestan 200–375 monedas** (antes 600–3000), menos que la laguna. Son el fiordo y la laguna con otra luz, y costaban más que los pintados a mano. Quien ya compró uno lo conserva.
- Por dentro: la XP que se paga y la que se muestra salen de la misma función, con una prueba que compara cada logro, jefe y misión semanal con lo que de verdad paga.

## 0.130.0 · 2026-11-25

Ganarte a ti mismo (etapa 6 de la ronda 2).

- **Ganarle a tu yo de hace 7 semanas da premio:** +60 XP, una vez por semana, y su propia línea en el resumen («Le ganaste a tu yo del 8 de octubre por 42 m»). Antes era solo una línea en tu carril. Cuenta si terminas la sesión (en Remo libre, 10 min o más).
- **Misión semanal «Más que tu yo pasado».** Cuando tienes una sesión de hace 6 a 8 semanas del mismo entrenamiento, ocupa el lugar de «Rival de la semana»: con plan, siempre (la semana del plan no deja hueco para una carrera); sin plan, una semana sí y otra no.
- **Devolver un reto.** Si le ganas al reto que te mandaron, el resumen y la tarjeta dicen por cuánto («Le ganó a Ana por 4 s»; en segundos si el reto era de distancia), y el botón de compartir te propone devolvérselo con tu sesión: «Le gané a tu reto, Ana, por 4 s… ¿Me alcanzas ahora?». Remar un reto hasta el final da el logro «Primer reto aceptado». Ganar un reto no da XP, para que nadie se mande retos fáciles.
- **La mejora real pesa más:** 600 XP (antes 250) y 80 monedas. Ahora también cuentan el 500 m, el 1000 m y tu FTP estimado (eFTP) cuando sube un 2 % sobre el de hace 6 semanas, en una sesión que lo empuja. Sigue siendo uno al mes como mucho.
- **Escalera de fuerza:** cada 5 W que sube tu FTP desde tu primera sesión con FTP es un escalón (+300 XP y 50 monedas), visible arriba en Logros. Sustituye a «Más fuerte», «Mucho más fuerte» y «Otro remero» (+10, +25 y +50 W): quien ya los tiene los conserva, y lo que pagaron no se cobra otra vez.
- En 2 años con un plan de 4 días salen 10 premios por mejora (antes 3). Lo remado hasta el 25 de noviembre se cuenta con las reglas de antes.

## 0.129.0 · 2026-11-25

Primer día y resumen (etapa 5 de la ronda 2).

- **«Hoy toca» cabe en una pantalla con Empezar.** La tarjeta muestra qué toca, por qué y tu primera semana. Lo demás va en un solo «Más», que dice en una línea lo que guarda: la XP, «¿Poco tiempo?», tu cita, los detalles y las preguntas de antes de remar (antes quedaban debajo de la barra, donde nadie las veía). Si vienes cargado o agotado, el aviso sigue a la vista. El «Más» recuerda si lo dejaste abierto.
- **El resumen va en orden:** lo que hiciste, tu esfuerzo, tu héroe y la XP, lo próximo, y las notas plegadas. En la primera sesión, elegir tu héroe sale en la primera pantalla (antes, tras casi dos pantallas y el formulario de perfil). La edad y el peso se piden desde el segundo resumen.
- **Los botones de esfuerzo caben a 360 px:** van en dos filas (3 + 2), con la palabra entera y la misma altura.
- **Tras una sesión dura sin tu esfuerzo, la pregunta se destaca:** «Un toque basta: en las sesiones duras, tu esfuerzo decide si suben tus rangos del plan».
- **Un resumen honesto.** Una sesión del plan cortada antes del 80 % dice «Empezaste Fondo · 1 de 38 min» en vez de «Entrenaste Fondo». Si en un fondo tu pulso medio fue de zona 4 o 5, lo dice sin regañar. «Te quedaste cerca 1» ahora es «1 logro casi conseguido: …», con el nombre.
- **El siguiente hito de Héroe es uno que alcanzas.** Si el jefe está abierto, el jefe. Si el siguiente hito grande está a más de 8 sesiones, tu próximo punto de talento, y el nivel 10 queda como «después» (antes decía «nivel 10 · ≈ 105 sesiones» el primer día).

## 0.128.0 · 2026-11-25

Clases justas (etapa 4 de la ronda 2).

- **Ninguna clase queda atrás por cómo remas.** Cada senda tiene al menos 2 talentos que pagan con cualquier forma de remar. El pirata cobra «Bolsa ligera» y «Botín escondido» (o «Partes del botín») cuando cumples una sesión con el 80 % en rango, aunque no haya carrera: robas los vatios del plan. Antes, siguiendo el plan, el pirata no cobraba ningún talento y llegaba a Legendario 10 semanas después que el resto. La sugerida cuenta para el «Maestro del dojo» del samurái y para la «Ley de la flota» del romano. Sin carrera, «Victoria de Nauloco» y «Regata de canoas» también pagan, y el «Grito de guerra» del vikingo paga al ganarle a un fantasma de Alta mar.
- **Las misiones de clase piden lo que haces.** «Rumbo pirata» pedía una sesión más de las que haces y casi nunca salía. Ahora pide tus sesiones de siempre, como las de las otras clases. «Dominio de Roma» también cuenta las sesiones del plan o sugeridas que cumples.
- **La hazaña de clase llega en 6 a 9 meses, sea cual sea tu clase.** Antes, el samurái la tenía en el primer mes, y el pirata que sigue el plan o el romano que rema libre no la tenían nunca. Ahora cada clase tiene su camino: 100 000 paladas, 150 fantasmas o 120 sesiones en rango, 3000 min técnicos, 1200 km o 30 semanas del plan. Todas tienen además uno común: 40 semanas con 2 sesiones o más, aunque no sean seguidas. La barra sigue al camino más avanzado.
- La diferencia de XP entre clases en 2 años baja del 14 % a menos del 4 % con plan, remo libre o sugeridas. Lo remado hasta el 25 de noviembre se cuenta con las reglas de antes, y quien ya tenía la hazaña la conserva.

## 0.127.1 · 2026-11-25

Una meta por bloque en el modo remo (etapa 3 de la ronda 2).

- **El nombre del bloque se lee entero** en Números y Gráfica (antes salía «1/3 · Calen…»). El número de bloque pasa a la línea del reloj: «Bloque 1/3 · luego Libre a 18–22 golpes/min».
- **Cada reloj dice qué cuenta.** El grande es el del bloque («Bloque 1/3»), y en la carrera el de la sesión dice «fin en 37:54» en vez de «faltan». En horizontal, el título de la carrera ya no pisa el reloj.
- **El verde es solo para cuando estás dentro.** Si remas por encima o por debajo de la zona que suma atributos, el reto dice hacia dónde ir («↓ 84–135 W para sumar Resistencia») en el color del texto. Con un bloque de golpes o de pulso, el reto de watts va en segundo plano.
- **La gráfica del modo remo sigue al bloque.** Muestra 10 minutos alrededor de ahora (antes, la sesión entera, y tu línea era una astilla al principio), con el plan completo en una tira fina arriba. Los bloques libres, de golpes o de pulso van en gris, y «Rango objetivo» solo sale si hay un rango de watts que cumplir.

## 0.127.0 · 2026-11-25

La historia avanza para todos (etapa 2 de la ronda 2).

- **Cada capítulo se abre al llegar a su nivel** (10, 20, 30…). Antes se abría también al juntar unos pocos kilómetros y sesiones, así que los jefes llegaban en racimos al principio y luego pasaban 10 meses o más sin ninguno. Ahora llega uno cerca de cada rango. Un capítulo que ya tenías abierto sigue abierto.
- **Sin plan, también vences al jefe con lo que te sugiere la app:** una sesión sugerida dura (umbral, VO₂, sprint o prueba) cumplida, o 3 sugeridas cumplidas en la misma semana. Antes solo contaban la prueba del jefe y las sesiones del plan, y quien remaba sin plan no vencía ninguno.
- **Si el jefe lleva 2 semanas esperando, la sesión del día te propone su prueba** («Hoy, el Guardián del muelle…»), salvo que vengas cargado o que ayer fuera dura.
- Las sesiones hasta el 25 de noviembre siguen con las reglas de siempre: nadie pierde un jefe ni XP.

## 0.126.5 · 2026-11-25

Letra más grande y mejor contraste (etapa 1 de la ronda 2: accesibilidad y letra).

- **Ya no hay textos de 12 px.** El tamaño más chico sube a 13 px en toda la app. Lo que se lee para decidir (precios, bloqueos y nombres de la Tienda, misiones, progreso de la hazaña, días del calendario y etiquetas de «Lo que sigue») pasa a 14 px.
- **El tema claro se lee mejor.** Los textos grises, el verde de la XP y el dorado de las monedas son más oscuros. En el modo remo, todo lo que lees llega a 7:1 (AAA) en los tres temas, también el botón Terminar, que ahora es un rojo más hondo.
- **Botones de 44 px también en tu teléfono.** El botón de salir del modo remo medía 40 px en horizontal. Los días del calendario de Programa y los de «Días que remas» en Ajustes medían 43 px a 360 px de ancho. Los enlaces dentro del texto («Planes › Programa ›», «Cambiar ›») tienen zona táctil de 44 px.
- **Las pruebas de accesibilidad corren también a 360 × 792**, el tamaño de tu teléfono, y revisan las cuatro subpestañas de Héroe y el modo remo de pie y en horizontal.

## 0.126.4 · 2026-11-24

La app abre con menos código (corrección previa C5 de la ronda 2).

- **La bienvenida y el detalle de la sesión ya no se bajan al abrir.** La bienvenida se carga solo si te falta hacerla (o si la repites desde Ayuda), y el detalle, al terminar o abrir una sesión. El código de la primera carga baja de 377,7 a unos 366 KB comprimidos (371 KB la primera vez, con la bienvenida).

## 0.126.3 · 2026-11-24

El reto ya no pasa por ningún servidor (corrección previa C4 de la ronda 2).

- **El enlace del reto va después del «#».** Antes iba en la dirección (`?reto=`), así que tus metros llegaban a los registros de GitHub Pages aunque el texto dijera que no pasaba por ningún servidor. Lo que va después del «#» se queda en el teléfono. Los enlaces que ya compartiste siguen valiendo.
- **La app solo carga su propio código.** Ahora entra texto de otras personas por los enlaces de reto, así que la página bloquea cualquier código que no sea suyo. Un nombre con trampas («<img onerror…>») se ve como texto y no hace nada. Todas las pruebas fallan si algo choca con esa regla.

## 0.126.2 · 2026-11-24

El cansancio que ves es el real (corrección previa C3 de la ronda 2).

- **Tus talentos y habilidades de intensidad ya no se apagan por error.** La app contaba como «intensa» cualquier sesión con FTP, aunque fuera un fondo suave, y tras dos sesiones en la semana los apagaba («Hoy tu furia descansa»). Ahora solo cuentan las sesiones duras y las que usaron un talento de intensidad.
- **Sin «carga disparada» en tus primeros meses.** La condición arrancaba en 0, así que remando siempre igual el aviso decía que tu carga se había disparado entre la semana 4 y la 6, y cambiaba tu sesión dura por un fondo. Ahora arranca con tu carga media de las 2 primeras semanas. Con la misma carga cada semana, el ratio queda en 0,9–1 y tu semana normal cae dentro del rango seguro.
- **El estado del cuerpo ya no sale un escalón peor tras remar.** La carga de hoy se sumaba dos veces y «Cargado» salía como «Muy cansado». Hoy y tu plan usan ahora el mismo cálculo y el mismo umbral de cansancio.
- La XP de las sesiones que ya tienes no cambia. Desde hoy, los talentos de intensidad pueden activarse en más carreras, como estaba previsto.

## 0.126.1 · 2026-11-24

Pruebas en las que se puede confiar (corrección previa C1 de la ronda 2).

- **Restaurar un respaldo ya no deja la reparación a medias.** Con otro héroe, la app se recargaba 1,5 s después de restaurar, aunque la reparación del historial siguiera corriendo, y no la repetía al volver a abrir. Ahora recarga cuando termina, y si se cierra antes, la repite entera al arrancar.
- **Compartir ya no falla cuando la imagen tarda en prepararse.** El botón se leía del evento después de esperar la imagen, cuando el navegador ya lo había soltado, y el envío se cortaba con un error.
- **Las pruebas pasan también en tu zona horaria.** Una prueba de la colección daba rojo en México porque comparaba con la fecha en UTC. Ahora el CI corre las unitarias en UTC, Ciudad de México y Madrid.
- **Las pruebas e2e van en dos mitades en paralelo**, para no rozar el tope de tiempo del CI, y las que pasan solo al reintentar salen en el resumen del trabajo, para arreglarlas en vez de esconderlas.

## 0.126.0 · 2026-11-24

Rema contra mí.

- **Comparte un reto.** Al compartir la imagen de una sesión va también un enlace (lo puedes apagar). Quien lo abre tiene tu sesión en su carril como un bote rosa que rema exactamente lo que remaste tú, en Remo libre o en el mismo entrenamiento.
- **Lo que viaja en el enlace:** tu nombre (el del héroe, si lo dejas), el entrenamiento, la fecha y tus metros cada 10 s. Ni pulso, ni peso, ni nada más. No pasa por ningún servidor.
- **Al abrir un reto** aparece «Reto de …» en las opciones de carrera, ya encendido. Lo apagas como cualquier referencia.

## 0.125.0 · 2026-11-24

El diagnóstico mide la batería.

- **Batería por sesión.** Ajustes › Diagnóstico muestra cuánto bajó la batería en la sesión y a cuánto por hora (por ejemplo «bajó 6 % en 58 min»). No cuenta si el teléfono cargó en algún momento o si la sesión duró menos de 6 minutos. Se guarda con cada sesión y va en el respaldo, como la latencia y los cuadros por segundo.
## 0.124.1 · 2026-11-24

Dos arreglos de diseño de la revisión de UX.

- **El nombre del bloque se lee entero en la vista Carrera.** Arriba a la izquierda salía «1/3 ·…» porque «luego Libre a 18–22 golpes/min» se comía el espacio. Ahora ese texto pasa a dos líneas y el nombre del bloque cabe.
- **Compartir, primero y a todo el ancho.** En la hoja de compartir, Compartir queda arriba a todo el ancho, con Guardar y Cerrar debajo. Antes quedaba sola a media anchura en una segunda fila. El orden con el teclado o el lector de pantalla es el mismo que se ve.

## 0.124.0 · 2026-11-24

El aviso «¿Lo hacemos más fácil?» llega antes.

- **Con 4 semanas de historial basta** (antes pedía 6). Compara tus 2 últimas semanas con las de antes, sin contar las semanas previas a tu primera sesión. Sigue saliendo una sola vez y sin reproches.

## 0.123.0 · 2026-11-23

Botes y velas nuevos en la carrera (aprobados por Ander).

- **Cascos pintados con el mismo motor que los héroes.** Cada clase tiene su bote, visto desde arriba en la 2D y desde la popa en la 3D. El vikingo es de roble en tingladillo. El pirata es de madera alquitranada con la borda crema. El samurái es de ciprés claro con la borda negra. El romano es de roble rojizo con la borda dorada y una franja púrpura. El polinesio es de koa, con amarres de cuerda trenzada.
- **El remero cabe en su bote.** Es más pequeño respecto al casco y sus remos van apoyados en los toletes. Las rodillas se abren hacia la borda al recoger, sin salirse ni esconderse bajo el bote, y los pies apuntan hacia delante.
- **Velas de verdad.** El mástil va a proa del remero, con su verga, y la vela se infla hacia delante con el viento de popa. En la 3D se ve su cara cóncava, con sus escotas a la borda. La tela es la de tu vela de la colección, o la clásica de tu clase.
- **Gallardete en el tope.** Ondea hacia delante, como la vela, con el color de la marca de tu vela.

## 0.122.0 · 2026-11-23

Insignias de capítulo con nombre propio.

- **Ya no son ropa de otra clase.** Las insignias de los capítulos 1 a 5 se llamaban como prendas de una clase (yelmo vikingo, sombrero pirata, kabuto…). Ahora cada una lleva el nombre de su capítulo: «Llave del muelle», «Escama de la Serpiente», «Diente del Kraken», «Brújula de mar abierto» y «Farol de la niebla».
- **Sin nombres repetidos.** La insignia del capítulo 5 ya no se llama igual que el talento «Corona naval».
- Las insignias que ya ganaste se conservan; solo cambia su nombre.

## 0.121.1 · 2026-11-23

Orillas más naturales en la vista 2D.

- **La costa, encima del agua.** Las rocas, la espuma, las flores y las ramas que sobresalen de la orilla se ven sobre el canal, y junto a la orilla el agua se aclara un poco, como un bajío.
- **La orilla de abajo, derecha.** Cada paisaje tiene su propia orilla de abajo, con los árboles, las casas y el iglú de pie mirando al agua (antes era la de arriba volteada).
- **Sin agua en los extremos.** La franja de tierra de los bordes ya no muestra pedazos de agua en la Bahía glaciar ni en la Costa mediterránea.

## 0.121.0 · 2026-11-23

Los días suaves se reman suaves (decisiones de Ander).

- **Sin edad, el pulso pasa a watts.** Un bloque «a pulso suave» se rema ahora en watts: con un FTP de 150, la zona 2 es 84–113 W. Antes quedaba «Libre» y nada te frenaba. La vista normal lo dice («con tu edad sería por pulso») y, en cuanto pones tu edad, vuelve a ser por pulso.
- **En un día suave del plan, ir fuerte no suma.** Desde el 24 de noviembre, los minutos por encima del 91 % de tu FTP en una sesión suave del plan ya no dan Fuerza ni Agilidad. Mientras remas, el reto pasa a una orden en ámbar, «Baja a 112–150 W». En el resumen salen aparte como minutos por encima del rango, sin puntos. Las sesiones de antes no cambian.

## 0.120.0 · 2026-11-23

La carrera gasta menos batería.

- **En pausa, la carrera va a 30 cuadros por segundo.** Con el bote quieto no hace falta más, y el teléfono trabaja la mitad.
- **«Ahorro de batería»** en Ajustes › Apariencia. La carrera se dibuja siempre a 30 cuadros por segundo y con un poco menos de detalle (densidad 1,5 como mucho). Sirve para sesiones largas o un teléfono que se calienta.

## 0.119.0 · 2026-11-23

Por dentro: el archivo de la sesión, partido en tres.

- **Nada cambia al remar.** `pantallas/sesion.js` pasaba de 1400 líneas y era el archivo en el que más chocaban los cambios. Ahora queda en tres: la conexión y el ciclo de la sesión (`sesion.js`), guardar y recuperar (`sesion-guardar.js`), y la voz y los avisos de la carrera (`sesion-voz.js`).

## 0.118.0 · 2026-11-23

El resumen y Progreso empiezan por tu plan.

- **Resumen en el orden en que sirve.** Arriba, lo que hiciste en una línea: «Fondo 25 min · 38:00 · 9,100 m · 2:06/500». Debajo vienen qué entrenaste, cómo se sintió, la próxima sesión y tu cita. El podio, la XP y los logros van después.
- **Sin podio si la carrera no contó.** Con menos de 5 minutos el resumen ya no muestra «Carrera sin terminar».
- **Progreso abre con tu semana del plan.** Dice, por ejemplo, «Semana 1 de 6 · 1 de 3 sesiones» y «25 de 110 min». Sin plan sigue la meta de km de siempre.
- **Las medidas sin dato van juntas** en una línea plegada, como «5 medidas aún sin dato ›». Solo las que tienen número ocupan tarjeta.

## 0.117.0 · 2026-11-23

Un aviso a tiempo si remas cada vez menos.

- **¿Lo hacemos más fácil?** Si remabas 2 veces por semana o más y en las últimas semanas bajaste a la mitad, o llevas 7 días sin remar, Hoy te lo dice una sola vez, sin reproches. Con un plan de 3 días o más ofrece bajar un día por semana; sin plan, un fondo suave. «Ahora no» lo cierra, y no vuelve a preguntar en 6 semanas. Si prefieres parar unas semanas, también está bien.
- **Una sola cuenta de monotonía.** El aviso de semana muy pareja y la métrica de Datos avanzados usan el mismo cálculo.

## 0.116.0 · 2026-11-23

Menos texto mientras remas, en Planes y en Ajustes.

- **Números con su unidad en el modo remo.** La distancia dice «1,250 m» y los watts máximos «210 W». El análisis de un fondo ya no muestra «Desacople -» cuando no hay dato: la lectura de abajo dice cómo medirlo.
- **Planes con un filtro a la vista.** El tipo de entrenamiento queda arriba y «Quiero subir…» se pliega en una línea. Cada tarjeta tiene un solo botón, «Entrenar»: «Copiar y editar» está dentro del detalle.
- **Ajustes › Tu perfil, plegado con su resumen** («35 años · 75 kg · 3 días»). Solo se abre solo si falta algo. Cada dato que falta dice para qué sirve dentro de su campo, en vez de una lista aparte.

## 0.115.0 · 2026-11-23

Rema contra ti mismo de hace casi dos meses.

- **«Yo hace 7 semanas».** En las opciones de carrera hay una tercera línea amarilla de referencia: tu misma sesión de este entrenamiento de hace 6 a 8 semanas, la más cercana a 7. Así ves en el agua cuánto mejoraste. Si no hay una en ese rango, la app te lo dice.

## 0.114.0 · 2026-11-23

Hoy propone una sola cosa.

- **La sesión del plan viene elegida también el día en que lo creas.** Un plan creado en domingo deja lista su primera sesión, la del lunes adelantada. Antes la tarjeta proponía Remo libre y debajo decía «Tu plan dice…».
- **Programa ya no dice «no hay sesiones»** cuando el plan arranca la semana que viene: dice «Tu semana 1 empieza el lun 9 nov.».
- **Lo hecho cierra la tarjeta.** Cuando ya remaste lo de hoy, Hoy dice «Hecho ✓» con la próxima sesión y su día. Desaparecen la versión corta y la promesa de XP, y Empezar abre un Remo libre suave por si quieres más.
- **La XP prevista va en una línea con las monedas.** El desglose se abre en «De dónde sale la XP».

## 0.113.0 · 2026-11-23

Los planes hacia una meta de 5 o 10 km entrenan a la intensidad correcta.

- **Zonas según tu nivel, no solo según la meta.** El fondo, el tramo firme y el umbral de un plan de 5 o 10 km se calculan ahora desde tu 2000 m equivalente. Antes salían del ritmo de la meta y en un 10 km quedaban unos 10 s por 500 m demasiado suaves. En un plan de 2000 m no cambia nada.
- **Series que siguen siendo la sesión clave.** En metas largas, las series a ritmo nunca van más lentas que tu umbral, así cada semana tiene su sesión dura de verdad.
- Los planes que ya tienes no cambian: se aplica al crear uno nuevo.

## 0.112.1 · 2026-11-23

La Costa mediterránea, repintada con el estilo de los héroes.

- **Costa pintada.** Acantilados de caliza con casitas blancas al fondo y mar azul; cipreses, piñonero, olivo, casa encalada, buganvilla, rocas, barca y romero pintados con el mismo motor y la misma mano que los retratos.
- **Pasto seco y mar azul pintados en la vista 3D**, con agua pintada en el canal de la vista 2D y una costa 2D con olivos, cipreses y rocas.
- Miniatura nueva en la tienda.
- **Marcas de metros más ligeras en 3D.** Los flotadores de todas las filas se pintan de una vez, así la vista 3D gasta menos en cada cuadro.

## 0.112.0 · 2026-11-23

Accesibilidad que se nota en el teléfono.

- El anillo de foco se ve en los tres temas: dorado en oscuro, marrón oscuro en claro y amarillo en contraste (antes era un naranja translúcido que en claro casi no se veía).
- Los bordes de los campos, los selects y los chips llegan a 3:1 contra el fondo; el texto de ejemplo de los campos también se lee mejor.
- Las pestañas de abajo y las del héroe se mueven con las flechas, Inicio y Fin; solo la elegida entra al tabular, cada una dice qué panel abre y las del héroe miden 44 px.
- Ajustes › Tus días: los siete días caben siempre en una fila, también a 360 px.

## 0.111.0 · 2026-11-23

La app cuida tu cuerpo un poco más.

- **Dónde te duele.** Si en «Antes de remar» marcas molestia o dolor, te pregunta dónde (espalda baja, rodillas, hombros o cuello, muñecas o manos) y el consejo de hoy cambia según la zona, por ejemplo «espalda firme al final de la palada».
- **Si se repite, la semana se suaviza.** Con molestia en la misma zona dos días o más en una semana, la app deja de proponerte sesiones duras y te sugiere consultar si no se va. Si un día respondes que ya no te duele, manda tu respuesta. El registro de molestias va en el respaldo.
- **Semana muy pareja, día de descanso.** Si remaste casi igual todos los días, sin días suaves ni de descanso, la próxima sesión suave del plan pasa a descanso, siempre que la semana te siga cabiendo.
- **Piernas cansadas.** En el detalle de una sesión, si sostuviste los watts subiendo la cadencia pero cada palada movió bastante menos, te lo avisa.

## 0.110.0 · 2026-11-23

Héroe más corto y sin contradicciones.

- La cabecera ya no dice dos niveles: debajo de «Nivel 1» la barra dice «0 / 750 XP · subes en ≈ 9 sesiones». Las pestañas del héroe ocupan todo el ancho.
- Misiones: el nombre y el premio van en una línea y lo que pide, debajo en pequeño. Las misiones de un solo paso ya no llevan una barra con «0 de 1».
- El jefe del capítulo dice su prueba en una línea; las otras formas de vencerlo están en «Otras formas de vencerlo».
- Ficha: sin «Últimas sesiones» (ya están en Progreso) ni el párrafo sobre los atributos, que pasa a una nota corta junto al título.

## 0.109.0 · 2026-11-23

Respaldos mucho más livianos.

- **El respaldo va comprimido.** Ajustes › Respaldo guarda un archivo `.json.gz` que pesa unas 10 veces menos: con muchas sesiones baja de decenas de MB a unos pocos, así cabe en el correo, en WhatsApp o en tu nube sin problema. Se arma sesión por sesión, sin cargar en memoria un texto gigante.
- **Restaurar acepta los dos.** Puedes restaurar el respaldo nuevo comprimido y también tus respaldos `.json` de antes.

## 0.108.0 · 2026-11-23

Las insignias dicen cómo se consiguen.

- Cada insignia, en Héroe › Ficha y en Progreso, dice «Cómo: …» con un verbo y la meta («rema 34 km en total»), lleva su avance con barra («20 de 34 km») y, cuando ya es tuya, la fecha en que la ganaste.
- Las de capítulo nombran al jefe de tu saga y cómo vencerlo; la del capítulo en curso dice qué falta para abrirlo o que ya puedes enfrentarlo.
- Las que te faltan salen primero, de la más cercana a la más lejana.
- «Rival avanzado» ya se puede ganar: basta ganar una carrera en Alta mar. Quien la ganó con el rival avanzado de antes la conserva.
- El aura de hielo sale una sola vez (tenía dos logros) y «Bajo 8 minutos», que ya no se puede ganar, no aparece si no la tienes.
- El jefe en Misiones nombra la insignia que da. En la Tienda, el detalle de una pieza bloqueada dice la hazaña con su meta o el jefe por su nombre, y lo que no te alcanza dice cuántas monedas te faltan.
- Los logros en escalera (km, sesiones, semanas, FTP, nivel) muestran su unidad en el avance.

## 0.107.2 · 2026-11-23

Las marcas de metros, integradas en el paisaje.

- **En 2D, sin franja lisa abajo.** La orilla pintada llega hasta el borde y cada marca es una estaca de madera en la orilla con su placa («0 m», «10 m»…). Junto al borde la placa se corre hacia dentro, así que el 0 m ya se ve. Sobre el agua, la raya es ahora una corchera discreta de puntos claros y oscuros.
- **En 3D, flotadores en vez de raya.** Las marcas transversales son una fila de flotadores claros y oscuros, y la placa de metros cuelga de una estaca en la orilla.

## 0.107.1 · 2026-11-23

Revisión de las etapas 20 a 23: el resumen al terminar y Progreso ya no cargan todas tus sesiones segundo a segundo, y Héroe y Progreso abren bien justo después de una actualización.

- **Resumen al terminar más rápido.** Al guardar una sesión, los récords, la XP, las insignias y la tarjeta se calculan con el resumen guardado de cada sesión anterior, no con todas sus muestras. Con 600 sesiones el cálculo del juego baja de más de 1 s a unos 50 ms y el teléfono no tiene que cargar cientos de MB en memoria justo al terminar.
- **Progreso y las referencias también.** La lista del historial, las capacidades (incluida tu base aeróbica, los watts a 150 lpm) y el motor semanal leen el resumen. Las muestras de una sesión se cargan solo al abrir su detalle o al usarla como referencia en la carrera.
- El resumen de cada sesión guarda ahora los watts por pulso. Las sesiones guardadas se resumen otra vez una sola vez, sin que tengas que hacer nada.
- **Sin mezclas de versiones.** Si la app se actualizó mientras la tenías abierta y luego entras por primera vez a Héroe o Progreso, se recarga sola para abrir la versión nueva completa, salvo que estés remando: en ese caso espera a que termines.
- **Aviso si no carga.** Si la pestaña no se puede descargar (por ejemplo, sin conexión antes de que quedara guardada), ves un aviso en vez de una pantalla en blanco.
## 0.107.0 · 2026-11-23

La tienda, por secciones y con menos texto.

- Héroe › Tienda se divide en Tu bote, Ventajas y Paisajes. Arriba dice una vez cuántas monedas tienes.
- Cada tarjeta muestra solo la muestra, el nombre, el precio o lo que falta («🔒 Nivel 20», «🔒 Jefe 3», «🔒 Hazaña») y un botón. Al tocarla se abre lo demás: qué es, su ventaja, cómo se consigue y la vista previa.
- Ya no se repite «Te faltan monedas» en cada botón: si no te alcanza, «Comprar» sale apagado.
- Las piezas del bote van de tres en tres y la hazaña de clase cabe en una línea con su barra.

## 0.106.1 · 2026-11-23

La Bahía glaciar, repintada con el estilo de los héroes.

- **Glaciar pintado.** Cumbres nevadas y frente de glaciar sobre agua oscura; témpanos, abetos nevados, bloques de hielo, iglú, rocas nevadas y pingüinos pintados con el mismo motor y la misma mano que los retratos.
- **Nieve y agua oscura pintadas en la vista 3D**, con bruma lejana; también hay agua pintada en el canal de la vista 2D y una costa 2D con témpanos, iglú y bosque.
- Miniatura nueva en la tienda.

## 0.106.0 · 2026-11-23

La app abre con menos peso.

- **Héroe y Progreso se bajan al abrirlos.** La ficha, el camino, las misiones, la colección y la tienda del héroe, y las gráficas y el historial de Progreso, ya no se descargan al abrir la app. Se bajan la primera vez que entras a su pestaña, y sin conexión también funcionan porque quedan guardados. El JavaScript de la primera carga baja de unos 380 KB a 360 KB comprimidos.
- El tope de JavaScript de la primera carga en las pruebas vuelve a 380 KB.

## 0.105.3 · 2026-11-22

El polinesio sigue la historia de Kupe, el gran navegante.

- Sus rangos van de remero con pala a navegante tatuado con taiaha, capitán con moko y jefe canoso con capa de plumas y pendiente de jade.

## 0.105.2 · 2026-11-23

El Lago de los cerezos, repintado con el estilo de los héroes.

- **Cerezos pintados.** Volcán nevado, colinas y cerezos en flor junto al lago; cerezos, pino japonés, bambú, torii, linterna de piedra, rocas e iris pintados con el mismo motor y la misma mano que los retratos.
- **Pasto con pétalos y agua azul pintados en la vista 3D**, con bruma lejana; también hay agua pintada en el canal de la vista 2D y una costa 2D con cerezos y torii.
- Miniatura nueva en la tienda.

## 0.105.1 · 2026-11-23

El Lago de otoño, repintado con el estilo de los héroes.

- **Otoño pintado.** Colinas con arces rojos y dorados entre niebla y un lago azul; pinos, arces, abedules, cabaña de troncos, rocas, helechos y canoa pintados con el mismo motor y la misma mano que los retratos.
- **Hojas caídas y agua azul pintadas en la vista 3D**, con bruma lejana; también hay agua pintada en el canal de la vista 2D y una costa 2D con bosque y cabaña.
- Miniatura nueva en la tienda.

## 0.105.0 · 2026-11-23

Menos texto arriba de cada pestaña y Misiones más corta.

- **Consejo de la primera visita en una línea.** La tarjeta con título, resumen y los botones «Cómo funciona» y «Entendido» pasa a ser una sola línea con un «?» que abre la guía y una × que la oculta. Ocupa unos 56 px en lugar de unos 140.
- **Cabecera del héroe más clara.** Debajo de la barra dice «Nivel 21 en ≈ 2 sesiones · 597 / 1.590 XP», en lugar de una frase de dos líneas con el total de XP.
- **Misiones: lo importante primero.** El capítulo y su jefe van arriba, sin la frase del desbloqueo repetida. De los logros se ven los 3 más cercanos y el resto queda plegado. La subpestaña pasa de unas 8,6 pantallas a unas 3.

## 0.104.0 · 2026-11-23

Historial que escala (primera parte).

- **Cada sesión guarda su resumen.** Al guardar una sesión, la app calcula una vez lo que antes sacaba de cada segundo remado: mejores tiempos y potencias, carga, minutos por zona, técnica, pausas y pulso. Las sesiones de antes se resumen solas la primera vez que abres la app con esta versión.
- **Héroe, plan, preparar y ajustes ya no cargan cada segundo remado.** Leen las sesiones con su resumen. Con 600 sesiones, esa lista pesa unas 22 veces menos que con las muestras (unos 3 MB frente a 66 MB en JSON). Las muestras completas se siguen leyendo al elegir tu sesión anterior o tu mejor marca como referencia, en el resumen al terminar, en el historial de Progreso, en el detalle y al hacer un respaldo.
- **Los mismos números.** Una prueba compara XP, nivel, monedas, misiones, récords, carga, FTP, metas sugeridas y la imagen del mes con y sin muestras, sesión por sesión y con todo el historial, y salen idénticos. Los respaldos de la v0.44 y de la v0.80 también dan lo mismo leídos con los resúmenes.
- Mientras se parte la carga por pantalla, el tope de JavaScript de la primera carga en las pruebas sube de 380 a 400 KB comprimidos (temporal; la meta sigue siendo 380 KB).

## 0.103.0 · 2026-11-22

El camino de tu clase, en una sola vista.

- **Camino.** Talentos y Rangos se juntan en la nueva subpestaña Camino, la primera del Héroe. Es una línea del nivel 1 al 90 con lo que trae cada rango: el título de tu clase, las mejoras de talento que se abren, la vela o el mascarón que ganas por nivel y el jefe de cada capítulo. El jefe lleva candado hasta su nivel y espadas cuando ya puedes vencerlo.
- **Siguiente hito.** Arriba se ve lo próximo que ganas y cuántas sesiones faltan a tu ritmo.
- **La senda, una decisión clara.** Antes del nivel 20 ya se ven las dos sendas de tu clase. Al llegar, la tarjeta te pide elegir y te recuerda que cambiar es gratis.
- **Menos texto.** Cada clase dice en una línea qué premia. Los números de cada talento siguen en «Talentos y senda», que se abre solo al tocar «Repartir».
- Corregido: las mejoras 1 y 2 decían «desde el nivel 1», pero el primer punto de talento llega en el nivel 3.

## 0.102.1 · 2026-11-22

El Cañón del desierto, repintado con el estilo de los héroes.

- **Cañón pintado.** Mesetas rojas sobre un río verde, saguaros, mezquites, casas de adobe, rocas rojas, salvia y biznagas pintados con el mismo motor y la misma mano que los retratos, el fiordo y la laguna.
- **Tierra roja y agua verde pintadas en la vista 3D**, con bruma lejana del color de las mesetas; también hay agua pintada en el canal de la vista 2D.
- Miniatura nueva en la tienda.

## 0.102.0 · 2026-11-22

Datos seguros antes de migrar.

- **Dos pestañas, una sola sesión.** Si la app está abierta en dos pestañas mientras remas, la otra ya no ofrece guardar ni descartar la sesión que sigue en curso, ni deja empezar otra encima. Si la pestaña donde remabas se cierra, la otra sí ofrece guardar lo remado, una sola vez.
- **Pruebas de caos.** Ahora se prueba que la sesión se guarda entera cuando el reloj salta 10 minutos hacia adelante (teléfono suspendido) o una hora hacia atrás (cambio de horario), cuando Chrome congela la pestaña y con dos pestañas abiertas. Se suman a las de disco lleno, transacción abortada y temporizador frenado.
- **Respaldos de versiones viejas.** Un respaldo con el formato de la v0.44 y otro con el de la v0.80 se restauran en cada versión nueva, y se comprueba que den los mismos totales, marcas, XP, nivel y monedas.
- **Revisión de tipos.** Los módulos de datos (base de datos, historial, respaldo y juego) se revisan con TypeScript sin compilar en cada cambio. Hoy no tienen ningún error.

## 0.101.1 · 2026-11-22

Vista previa en la tienda y más paisaje en la vista aérea 2D.

- **Vista previa de paisajes y piezas del bote.** Cada paisaje y cada vela, mascarón o pala que no traes puesta tiene un botón «Vista previa»: abre una carrera de muestra con tu personaje y tres rivales, ya con ese paisaje o esa pieza, en 3D y en 2D al tocarla. Al cerrarla vuelve lo que tenías y no se gasta nada.

- **Orillas más anchas en la vista 2D vertical** (en horizontal crecen poco para no achicar los botes): ahora se ven los árboles, cabañas, palmeras, el fare y las rocas de la costa pintada, no solo una franja de arena o piedra.
- **Agua pintada en el canal 2D del fiordo**, con la misma mano que la vista 3D.
- Las texturas del fiordo se igualaron de brillo para que no se noten las uniones.

## 0.101.0 · 2026-11-22

La imagen compartida, en el momento justo.

- **Compártelo tras un hito.** Si la sesión venció a un jefe, terminó tu plan, subió tu rango, completó una semana del plan, rompió un récord o le ganó a un fantasma por 25 m o menos, el resumen lo dice arriba con un botón para compartir. Las sesiones normales siguen con el botón de siempre, sin insistir.
- **Una plantilla por hito.** La imagen lleva el sello del momento («¡JEFE VENCIDO!», «PLAN COMPLETO», «NUEVO RANGO», «SEMANA COMPLETA», «POR UN PELO») y su frase: el jefe con la pieza ganada para el bote, el plan con sus semanas en una tira, el fantasma con los metros de diferencia. El récord conserva la suya, con la marca anterior tachada.

## 0.100.1 · 2026-11-22

El romano sigue la historia de Julio César.

- Sus rangos van de recluta con corona de roble a tribuno, general con capa roja y dictador canoso con laurel de oro y capa púrpura.

## 0.100.0 · 2026-11-22

La laguna tropical, repintada con el estilo de los héroes.

- **Laguna pintada.** Islas volcánicas, nubes, palmeras, fare, canoa, rocas volcánicas y arbustos con hibiscos pintados con el mismo motor y la misma mano que los retratos y el fiordo.
- **Arena y agua turquesa pintadas en la vista 3D**, en perspectiva y moviéndose con la carrera, con bruma lejana del color del pie de las islas. Las variantes (atardecer, luna llena, dorada) las tiñen igual.
- **Sin cortes en el agua.** Las franjas de la textura ahora empiezan justo donde acaba la anterior y son más finas; también se nota en el fiordo.
- Al comprar un paisaje se descargan también sus texturas de suelo y agua para verlo sin conexión.
## 0.99.1 · 2026-11-22

El pirata sigue la historia de Barbanegra.

- Sus rangos van de marinero raso a corsario y capitán con pistolas, y termina como leyenda canosa con la barba trenzada y humo de mechas bajo el sombrero.

## 0.99.0 · 2026-11-22

Bienvenida en 3 toques y primera semana guiada.

- **De abrir la app a remar en 3 toques.** La primera vez solo pregunta tu objetivo. Los días (según cuántos remas) y la hora (19:00) ya vienen puestos y se ven en una línea en el paso de conectar, con «Cambiar» por si quieres otros. Luego Conectar (o el modo demo) y Empezar. Antes eran unos 10 toques.
- **El héroe se elige al terminar tu primera sesión.** Es lo primero del resumen y se queda con la experiencia que acabas de ganar.
- **Perfil por partes.** En el resumen de tus primeras 3 sesiones, si faltan, solo se piden tu edad y tu peso, que afinan tus calorías y tu pulso máximo. «Ahora no» no vuelve a preguntar; el resto sigue en Ajustes › Tu perfil.
- **«Tu primera semana · 1 de 3».** En la tarjeta Hoy, durante los primeros 7 días del plan, cuántas sesiones de esa semana llevas.
- Repetir la bienvenida desde Ajustes sigue repasando héroe, objetivo y perfil.

## 0.98.0 · 2026-11-22

El fiordo, repintado con el mismo estilo que los héroes.

- **Paisaje pintado.** Montañas al atardecer, pinos, abedules, cabaña, rocas y juncos pintados con el mismo motor y la misma mano que los retratos nuevos. El panorama ya no se ve espejado.
- **Suelo y agua pintados en la vista 3D.** Las orillas tienen pasto con musgo y el canal tiene ondas, en perspectiva y moviéndose con la carrera, en lugar de colores planos. A lo lejos se funden con una bruma del color del pie de las montañas.
- **Mismo rendimiento.** El suelo y el agua se pintan en un lienzo aparte a un píxel por punto; en la prueba con la CPU ×4 del teléfono de Ander la vista 3D se queda entre 24 y 30 cuadros por segundo.
- Las variantes del fiordo (invierno, tormenta, aurora) tiñen también el suelo y el agua.

## 0.97.0 · 2026-11-22

La app abre más rápido y las actualizaciones bajan solo lo que cambió.

- **Abre al instante.** Una vez instalada, la app abre con el código de su versión guardado en el teléfono, aunque la red esté lenta o caída. Mientras la usas, mira en segundo plano si hay una versión nueva y la deja lista para la próxima vez que la abras.
- **Primera carga más rápida.** La página pide todos sus módulos a la vez en lugar de irlos descubriendo uno por uno: con internet lento (400 ms de latencia), de 3.9 s a 3.1 s hasta que la página está lista.
- **Actualizaciones ligeras.** Cada archivo lleva una huella de su contenido (huellas.json). Al actualizar, la app copia lo que no cambió y solo baja lo distinto: una versión sin arte nuevo pasa de bajar unos 3.5 MB a unos pocos KB más el código que cambió. Las imágenes, voces y videos ya no se borran con cada versión.
- **Para quien desarrolla:** `npm test` regenera huellas.json y la lista de precarga de index.html (`npm run huellas` hace solo eso). En el CI, una prueba comprueba que se subieron al día.

## 0.96.1 · 2026-11-22

El vikingo sigue la historia de Ragnar Lothbrok.

- Sus 9 rangos van de granjero con hoz y trenza a saqueador, explorador tatuado, jefe, conde y rey con manto de oso negro.

## 0.96.0 · 2026-11-22

Tarjetas para compartir tu semana y tu mes.

- **Compartir mi semana / mi mes.** En Progreso, debajo de la gráfica de Semanas y Meses. La misma vista previa que la de la sesión, en 9:16, 4:5 y 1:1, y eliges esta semana o la pasada (este mes o el pasado). Los lunes y martes (y del 1 al 5 del mes) sale primero la que acaba de terminar.
- **La semanal («Tablero»):** los km, el cambio contra la semana pasada, una equivalencia con un lugar conocido («Como cruzar el Estrecho de Gibraltar 2 veces»), las últimas 8 semanas con el promedio de las 4 anteriores, tiempo, calorías estimadas, split promedio, sesiones del plan y hasta 3 logros.
- **La mensual («Póster»):** con el paisaje y el héroe, los km del mes, el cambio contra el anterior, la equivalencia, tiempo, calorías estimadas, sesiones, lo que mejoró (mejor 2000 m, ritmo de una hora con prueba de FTP y split en los fondos) y los logros del mes.
- **Honesta:** nada en rojo. Si bajó, el dato de antes va en gris; si no hubo nada antes, «Semana de regreso». Las mejoras solo salen con una marca anterior con qué comparar.
- Nuevo lugar para las equivalencias: el Canal de Panamá (82 km).

## 0.95.0 · 2026-11-22

Tus marcas se miden contra ti, no contra otra máquina.

- **⚖ Sin tiempos de Concept2.** Los watts de la RW200 salen de su propia calibración, así que un «2000 m en menos de 8:00» no significa lo mismo que en un Concept2. Desde el 24 de noviembre de 2026, el aura de hielo se gana con el logro «Más rápido que al empezar»: bajar un 5 % tu primer 2000 m (200 monedas, como antes).
- **Insignias nuevas:** «Más rápido que al empezar» (3 % menos que tu primer 2000 m) y «Otro remero en 2000 m» (6 %).
- **Lo ganado se queda.** «Bajo 8 minutos» y «Bajo 7 minutos» se retiran, pero quien ya las tiene por un 2000 m de antes del corte las conserva, con su aura. Si no las tienes, ya no salen en la lista.

## 0.94.0 · 2026-11-22

Logo nuevo: el escudo de las clases.

- **Ícono y marca.** El sello del amanecer deja su lugar a un escudo azul noche con borde ámbar, dos remos cruzados y tres estrellas de rango. La palabra ROWER pasa a la letra Cinzel. Los colores son los de siempre.
- **Apertura.** Al abrir la app, el escudo cae, se cruzan los remos y el blasón pasa por los colores del vikingo, el pirata, el samurái, el romano y el polinesio con su nombre debajo. Luego se queda azul y ámbar, lo recorre un destello y se encienden las estrellas. Dura unos 2.5 s y, con «reducir movimiento», no se muestra.
- La tarjeta para compartir usa la marca nueva sin cambios en su código.

## 0.93.0 · 2026-11-22

Una tarjeta para compartir que se entiende sin saber de remo.

- **Diseño nuevo.** Arriba, el paisaje de su héroe con la figura de pie sobre el agua, su XP al hombro y el dato grande sobre el horizonte. Abajo: qué entrenamiento fue, qué tan duro, si se completó y por qué importa.
- **Qué tan duro, en palabras.** Un medidor de 5 barras junto al título: Suave, Firme, Fuerte, Muy fuerte o A tope, por la intensidad frente a su FTP (o por el esfuerzo que marcó si no hay FTP).
- **El dato grande según la sesión.** En una prueba, el tiempo con la marca anterior tachada, cuánto bajó y lo que falta para la meta del plan, más los parciales de 500 m. En intervalos, el % del tiempo en el ritmo del plan y cuántas series quedaron dentro. En VO₂, los minutos muy fuertes. En la prueba de FTP, el FTP nuevo con el anterior tachado. En técnica, los metros por palada. En fondo y remo libre, la distancia y lo que sea cierto: su mejor marca, sus mejores 20 min del mes o su remo libre más largo del mes. Si quedó a medias, los minutos remados con lo que faltaba, sin ✓ ni podio.
- **En tercera persona.** La tarjeta la ven otros: «a 18 m de Kaito», «42 m delante de Haakon el Rojo». El podio de la carrera va en el formato de historia (9:16).
- **Honesta.** Nada de comparaciones con otras máquinas ni la potencia máxima de una palada como récord. Las calorías, si se encienden, dicen «kcal estimadas».
- **Carga más ligera.** La tarjeta y su pintor se cargan al abrir «Compartir imagen», no al arrancar la app.

## 0.92.1 · 2026-11-21

Los héroes nuevos llegan seguro al actualizar.

- El romano, el samurái y el vikingo ya muestran en la app las ilustraciones nuevas de sus rangos. Se habían guardado los originales pero faltaba convertirlos a las imágenes que usa la app.
- Al instalar una versión nueva, la app descarga de nuevo las ilustraciones de los héroes y los paisajes en lugar de reutilizar la copia que guardaba el navegador, que podía ser la anterior.

## 0.92.0 · 2026-11-22

Premio por mejorar de verdad, y rivales que reman con tu curva.

- **⚖ Mejora real.** Bajar un 2 % tu mejor 2000 m o 5000 m, o subir un 2 % los watts de tu prueba de FTP, da 250 XP y 50 monedas, uno al mes como mucho. Cuenta desde el 24 de noviembre de 2026: la XP de las sesiones anteriores no cambia.
- **Rivales con tu curva.** Con tu CP y W′ medidos, los rivales de una meta de distancia reparten el esfuerzo con el mismo motor que da tus tiempos estimados: aprietan un poco más en las distancias donde tu curva dice que rindes más, y un poco menos donde rindes menos. El 5000 m sigue igual y la curva nunca se aparta más de un 5 % de potencia de la de siempre (menos de un 2 % en tiempo), así que la dificultad no cambia de golpe. Sin CP medida, todo sigue como antes.

## 0.91.1 · 2026-11-21

El pirata, rehecho con la misma progresión que el resto.

- Novato nuevo al estilo de los demás héroes (grumete descalzo con pañuelo rojo y cabilla de madera) y rangos 2 a 9 generados a partir de él, para que conserve la cara hasta el señor pirata con casaca granate, charreteras y pluma.
- Generadas con Open Generative AI en modo local (stable-diffusion.cpp con Z-Image Turbo) e importadas con `tools/ingest-character.mjs`.

## 0.91.0 · 2026-11-21

Un solo motor para tus tiempos estimados, y tu meta a la vista.

- **Las mismas cifras en toda la app.** El detalle de la sesión y el asistente de metas ahora sacan tus tiempos del mismo motor: tu curva de potencia (CP y W′ con tus esfuerzos a tope). Antes cada pantalla usaba su cálculo y podían diferir entre un 2 % y un 5 %. Donde ya tienes una marca de los últimos 90 días, manda tu marca. Sin datos para la curva, la ley de Paul queda de respaldo.
- **Con un rango honesto.** Cada tiempo estimado lleva su rango, por ejemplo «7:38 (entre 7:27 y 7:49)». El rango se ensancha si la app falló más de la cuenta en tus marcas anteriores.
- **Tu meta en Hoy.** Con un plan hacia una meta, Hoy muestra tu tiempo estimado frente a la meta: «Tus 2 km estimados: 7:58 → meta 7:50 (te faltan 8 s)».
- Por encima de 30 min, el motor tiene en cuenta que la potencia cae un poco más (modelo Omni-PD).
## 0.90.1 · 2026-11-21

Ilustraciones nuevas para el romano, el samurái y el vikingo.

- El romano y el samurái estrenan los 9 rangos con ilustración semirrealista pintada, en la línea del polinesio: de recluta con escudo de mimbre a legado con coraza dorada, y de campesino con palo de madera a señor con kabuto de media luna.
- El vikingo conserva su novato y renueva los rangos 2 a 9, generados a partir de él para que no cambie la cara: del gorro de cuero al casco de anteojeras con capa de lobo.
- Generadas con Open Generative AI en modo local (stable-diffusion.cpp con Z-Image Turbo) e importadas con `tools/ingest-character.mjs`.

## 0.90.0 · 2026-11-21

Medir cuánto acierta la app con tu rendimiento.

- **Tu batería anaeróbica, con esfuerzos de verdad.** La potencia crítica (CP) y la batería (W′) ahora solo usan esfuerzos a tope y parejos. Antes contaban también los trozos de un esfuerzo más largo, por ejemplo los 3 min dentro de un 20 min, y la batería salía hasta un 48 % más pequeña. Con solo una prueba de 20 min ya tienes batería en el modo remo, con un valor por defecto (unos 200 J por kg) que Progreso marca como estimado.
- **Lo que la app predecía, guardado.** Cuando remas a tope un 500, 2000, 5000 o 10 000 m (en una prueba, o una marca nueva cerca de tu máximo), la sesión guarda qué tiempo predecía la app antes. Con Datos avanzados, el detalle lo muestra («Tus 2 km: la app predecía 7:45 y remaste 7:37») y Progreso enseña el error medio.
- **Una prueba que vigila el modelo.** `pruebas/prediccion.test.mjs` simula medio año de un remero y falla si el error de las predicciones empeora (hoy 1.3 %) o si la W′ vuelve a desviarse más de un 5 %.

## 0.89.0 · 2026-11-21

Empezar y seguir la sesión sin pelearte con el teléfono.

- **Empezar desde el modo remo.** Con el teléfono ya en el soporte, Empezar está ahí mismo. Y si enciendes «Empezar al dar la primera palada», basta con remar.
- **Atajos en el icono.** Mantén pulsado el icono de Rower: «Entrenar hoy» y «Remo libre» abren el modo remo listo para empezar.
- **Gestos más tolerantes.** El doble toque tiene más margen (450 ms) y mantener pulsado también pausa. Cada gesto reconocido vibra.
- **Sin mirar la pantalla.** Si llevas 10 s fuera de tu rango en una serie, el teléfono vibra: tres toques cortos para subir, uno largo para bajar. En los 30 s finales de cada serie, voz y vibración propia.
- **Vista «solo un número».** Los watts a pantalla casi completa, para remar mirando por la ventana. Va después de los números grandes al cambiar de vista, y se puede elegir en Ajustes.
- **Un primer día sin ruido.** Tras la bienvenida solo ves «Hoy toca» y Empezar: sin confeti, sin consejo de la pestaña y sin Opciones de carrera hasta tu primera sesión. Las preguntas de «Antes de remar» pasan encima de Empezar, donde se ven.

## 0.88.0 · 2026-11-21

La imagen para compartir se ve antes de mandarla, habla claro y tiene los colores de la app.

- **Vista previa.** «Compartir imagen» abre primero la imagen. Ahí eliges el formato (historia 9:16, vertical 4:5 o cuadrada 1:1) y qué enseñar: el nombre de tu héroe sale, el pulso y las calorías no, hasta que los enciendas. Después, Guardar o Compartir.
- **Un dato protagonista.** Grande y según la sesión: un récord si lo hubo, el tiempo en la prueba de 2000 m, el % del tiempo en tu rango en los intervalos, o la distancia. Debajo, tres datos más (el mejor minuto en los intervalos, el split en la prueba).
- **Título honesto.** «✓ Completado», «18 de 25 min» si la dejaste a medias o «Versión corta de 15 min», y «Semana 2 de 6 · sesión 3 de 4» si era del plan.
- **Con la letra y los colores de Rower.** Barlow Condensed para los números, un solo logo y todo el texto con buen contraste (al menos 4,5:1). En historias, el texto queda lejos de los bordes, donde la app pone sus botones.

## 0.87.0 · 2026-11-21

Fallar un día o una semana ya no te saca del camino. Lo que da XP cuenta desde el lunes 23 de noviembre, y lo ganado antes de ese día no cambia.

- **«Solo tengo 15 / 20 min».** En Hoy, con la sesión del día elegida, una versión corta conserva el estímulo clave: 5 min de calentamiento, el trabajo que quepa (2 de 4 series enteras, por ejemplo, o un fondo más corto) y 3 min de enfriamiento. Cuenta como la sesión del plan hecha a medias: mantiene la racha y la semana, y paga «Sesión del plan terminada» (la mitad).
- **Protocolo de regreso.** Al volver tras un parón, la app te da la bienvenida sin reproches y adapta el plan:
  - De 5 a 9 días fuera, tu primera sesión va al 80 %.
  - De 10 a 20 días, una semana de vuelta al 65 % del trabajo y con los rangos un 5 % más bajos. Si la semana anterior quedó a medias, el plan la repite y se alarga.
  - Desde 21 días, Hoy propone rehacer el plan desde hoy.
  - Sin plan, te sugiere un fondo suave.
- **Escudos de racha.** Cada semana del plan cumplida guarda un escudo, hasta 2. Un escudo salva solo un día perdido para que la racha no se corte. Progreso muestra tus escudos y tu mejor racha, y si la racha se corta dice «hoy empieza una racha nueva».
- **Sesión de regreso.** Tras 10 días o más sin remar, tus 3 primeras sesiones pagan como la sesión del día (+150) aunque sean suaves. No es un multiplicador, para no premiar parar.

## 0.86.0 · 2026-11-21

Una cita con el remo: eliges qué días y a qué hora remas, y tu calendario te lo recuerda. Todo funciona sin servidor.

- **Tus días y tu hora.** En Ajustes › Perfil marcas tus días (de 1 a 5) y tu hora habitual. Vienen ya puestos: los días de siempre para tus días por semana y las 19:00, así la bienvenida no suma toques. Los días marcados son tus días por semana. El plan se arma en esos días, sin dos sesiones duras seguidas. Si tu plan va en otros días, Perfil te ofrece rehacerlo.
- **Tu próxima cita en Hoy:** «Tu próxima cita: el jueves, 19:00 · Fondo 45». Con plan, es su próxima sesión; sin plan, el próximo de tus días.
- **Al calendario.** «Añadir a mi calendario» baja un archivo .ics con lo que queda de tu plan (o tus días de las próximas 4 semanas), con un aviso 30 min antes. Si el plan cambia, se vuelve a añadir.
- **Cierre con cita.** El resumen de la sesión termina con «¿Cuándo remas la próxima?», el día y la hora. Puedes añadir esa cita a tu calendario o cambiarla de día y de hora.

## 0.85.0 · 2026-11-21

El plan se paga una vez. Desde el lunes 23 de noviembre las misiones piden lo que no harías de todas formas, y la XP que repetían pasa a la carga del entrenamiento. Lo ganado antes de ese día no cambia.

- **Una misión diaria por día de remo**, no tres. Sale la primera que toque de esta lista:
  - La prueba que toca, si hoy el plan tiene una prueba.
  - La cadencia del bloque, en un día con sesión del plan: minutos con la cadencia estable y la potencia pareja.
  - Un descanso de verdad tras un día de 60 puntos o más: descansa o rema solo suave.
  - Tu capacidad más floja, en un día sin sesión del plan (umbral y VO₂máx solo martes y jueves) o una carrera contra fantasmas, nunca en un día del plan.
- Fuera «Fiel al plan», «La sesión del día», «Remo de recuperación» y «Semana fiel»: «Sesión del plan cumplida» y la semana cumplida ya pagan el plan. Con plan, tampoco sale «Semana pareja», porque la diaria ya pide la cadencia cada día. «Dominio de Roma» pide menos diarias, porque ahora hay una por día.
- La carga del entrenamiento paga el doble: 10 XP por punto hasta 30 y 5 de 30 a 60, con el mismo tope de 60 puntos por día. Con un plan de 4 días, Legendario sigue llegando hacia los 18 meses, y las misiones pasan del 43 % al 16 % de la XP. Las monedas bajan entre un 2 y un 17 % según cómo remes, así la colección dura más.
- Pruebas: el simulador de 2 años es ahora una prueba de la curva. Falla si con un plan de 4 días Legendario llega fuera de 16–20 meses, si con remo libre llega antes de 24 meses o si una diaria vale más que media sesión. Las pruebas por propiedades comprueban que la XP y el nivel nunca bajan y que las monedas nunca son negativas. Otra prueba comprueba que un historial anterior al corte da la misma XP que antes.

## 0.84.0 · 2026-11-21

La carga se calcula aunque no tengas FTP, y el FTP se mantiene al día solo con tus sesiones.

- **Carga por esfuerzo (sRPE).** Sin FTP, o si la consola no manda watts, la carga sale de cómo se sintió la sesión × sus minutos. De serie, una hora a tu FTP sentida como un 7 vale unos 100. Con 3 sesiones que tengan watts y esfuerzo a la vez, el factor se calibra a ti. La forma, el ratio de carga y la recuperación ya cuentan esas sesiones. En el resumen, con Datos avanzados, la carga dice si sale del esfuerzo.
- **FTP vivo.** La app propone cambiar tu FTP con un toque y nunca lo cambia sola:
  - Lo propone subir cuando la mediana de tus 3 mejores sesiones de los últimos 90 días pasa de tu FTP. Antes bastaba una sola sesión buena.
  - Lo propone bajar si tu potencia crítica de las últimas 6 semanas, con alguna sesión dura, cae más de un 5 %.
  - También lo propone bajar un 5 % si llevas 21 días sin una sesión dura.
  - Si aceptas o tocas «Ahora no», no vuelve a proponer nada durante 14 días.
- **Esfuerzo en 5 botones grandes:** Fácil, Moderado, Duro, Muy duro y Máximo. Se guardan como 2, 4, 6, 8 y 10 en la escala CR10, y «Afinar de 1 a 10» da la escala entera.
- «Tu constancia» muestra qué parte de tus sesiones de los últimos 28 días tiene carga conocida y cuál tiene tu esfuerzo marcado.

## 0.83.0 · 2026-11-21

Más fácil de usar con lector de pantalla y con el dedo, y un CI que vigila todas las pantallas.

- La bienvenida, el resumen de la sesión, Progreso y Planes pasan axe (WCAG 2.1 AA) con los tres temas, como ya lo hacían Entrenar, el modo remo, Héroe y Ajustes. Lo corregido:
  - Las opciones de la bienvenida y del asistente de plan se anuncian como elegidas.
  - Mejor contraste en el escalón de plata del podio, los días sin sesión del calendario, las insignias por ganar, los nombres técnicos de las capacidades, el «Hecho» del plan y las dificultades en el tema claro.
  - Las filas del historial y de tus entrenamientos son botones de verdad dentro de su lista.
  - La curva del plan es un grupo de botones con nombre, y Programa tiene sus títulos en orden.
  - El menú de abajo es una zona de navegación.
- Todo lo que se toca mide al menos 44 px: chips, botones chicos, segmentos, pestañas de Planes, enlaces y nombres de las tarjetas. Las excepciones son el «?» de ayuda, que ya tenía 44 px de zona táctil, y la escala de esfuerzo del 1 al 10, que en una fila no cabe a 44 px de ancho.
- Con una hoja, un diálogo, la bienvenida o el modo remo abiertos, lo de detrás queda inerte. El foco entra en la capa y, al cerrarla, vuelve a donde estaba, por ejemplo a la fila de la sesión que abriste.
- CI: cada PR muestra la cobertura de las pruebas unitarias en el resumen del trabajo (y el lcov como artefacto). Las acciones de GitHub van fijadas por SHA.

## 0.82.0 · 2026-11-21

La app mide tu constancia, solo en tu teléfono, para saber qué te ayuda a seguir remando.

- Nueva tarjeta «Tu constancia» en Progreso, visible con Datos avanzados. Muestra tus sesiones por semana (8 semanas), cuánto del plan cumpliste, tus pausas de 4 días o más (y las de 8 o más), cuánto tardas de normal en volver tras una pausa y la pausa más larga.
- En los últimos 28 días también muestra cuántos días abriste la app, cuántas sesiones empezaste y cuántas dejaste (muy cortas, descartadas, sin acabar el plan o cerradas sin recuperar), y cuántas imágenes compartiste.
- Quedan anotados como eventos locales abrir la app, empezar y terminar una sesión, cada paso de la bienvenida y compartir la imagen. Se guardan como mucho 3000 y nunca salen del teléfono.
- Los eventos van en el respaldo y se suman sin repetirse al restaurarlo.

## 0.81.0 · 2026-11-21

El plan «Meta 2000 m» pasa a ser un plan de verdad: sale del mismo motor que los demás planes, con sus topes y su descarga.

- Una sola sesión dura por semana, que alterna umbral (series largas a tu split meta + 10 s) y ritmo (tramos de 500 a 750 m a tu split meta). El resto son fondos suaves y un fondo con tramos firmes: cerca del 80/20.
- Mismos topes que los otros planes: la carga semanal sube como mucho un 15 %, hay semana de descarga y el trabajo por encima del umbral está limitado.
- La prueba de la distancia, a mitad y al final del plan, con afinamiento: esa semana las otras sesiones bajan un 20 % (mitad) o un 45 % (final).
- Cada bloque lleva una cadencia guía según su zona: 18–22 golpes/min en suave, 20–24 en firme, 24–28 en umbral y 28–34 a ritmo de carrera. Se ve junto a la meta del bloque y se dice por voz; los sprints no llevan.
- En un bloque suave con guía, si pasas 2 golpes del tope durante un minuto, la app te avisa con voz y un aviso corto.
- El plan se adapta a tu nivel (empezando, a veces o seguido) según tu historial.

## 0.80.0 · 2026-11-21

El sensor, más fiable: los números llegan antes y un corte de la consola ya no deja la sesión colgada.

- Los watts, el split y los golpes se pintan en cuanto llega el dato de la consola, no en el siguiente tic de cada segundo (hasta 1 s menos de retraso visible).
- Vigilante: si la consola deja de mandar datos 4 s mientras remas con el Bluetooth aún conectado, la app dice «La consola no responde», fuerza la desconexión y reconecta sola. Antes esperaba un aviso de Chrome que, con la consola colgada, podía no llegar.
- Con una sesión en marcha la reconexión ya no se rinde a los 5 intentos (unos 15 s): sigue con una espera que crece hasta 5 s. Sin sesión, sigue rindiéndose a los 5. Cada intento de conexión tiene un límite de 10 s.
- La banda de pulso también reconecta sola si se corta, con las mismas reglas. Mientras tanto el pulso marca 0.
- El modo remo vuelve a empezar apagado (decisión de Ander): se abre con su botón o con el ajuste «Abrir modo remo al iniciar sesión».
- Pruebas que reproducen sesiones grabadas de la consola con su ritmo real (`pruebas/grabaciones`). Por ahora hay una sintética con un corte; las reales de la RW200 se añaden copiando el registro de Ajustes › Diagnóstico.

## 0.79.0 · 2026-11-21

Los números se leen remando, a 1,5 m del teléfono y en pleno esfuerzo.

- Watts de 64 px o más en todas las vistas del modo remo. En la carrera en vertical pasan de 24 a unos 74 px, con el split a 40 px al lado (el lago se encoge un poco). En horizontal, de 41 a 74 px en la carrera y de 48 a 64 px en la gráfica.
- El modo remo se abre solo al empezar la sesión. Si prefieres la vista normal, apágalo en Ajustes › «Abrir modo remo al iniciar sesión».
- Los avisos ya no tapan los números: en el modo remo salen arriba, sobre la cabecera. Van en cola, uno a la vez: el siguiente espera a que el actual lleve 1,5 s en pantalla en lugar de pisarlo. Los de seguridad (conexión, guardar) pasan primero y los del juego al final. Fuera el aviso duplicado al abrir el modo remo.
- Contraste 7:1 en el modo remo con el tema oscuro: etiquetas más claras y Terminar en un rojo más hondo.
- Carrera en 3D: la cámara va más cerca y más baja, así tu bote y los de al lado se ven unas 1,5 veces más grandes. La tabla de rivales se pliega a una línea con el más cercano («Silas Crane +1 m · 2 más»), a 14 px.
- Al terminar, la vista previa de Entrenar espera a que la sesión quede guardada antes de leer el historial, y si esa lectura falla se anota en el registro en lugar de dar un error.

## 0.78.0 · 2026-11-21

Una sola racha y un solo «qué toca»: la app ya no te pide cosas distintas a la vez.

- Una racha: los días seguidos cumpliendo tu plan (las sesiones y los descansos). Desde el 22 de noviembre la racha ya no da XP ni Voluntad, para que no compita con el plan. Remar fuerte en un día de descanso ya no la rompe (antes se perdía por entrenar de más). Progreso enseña esa racha, las semanas del plan cumplidas y tu mejor marca; sin plan, las semanas seguidas remando. Desaparece «días seguidos remando».
- «Semana perfecta» se gana al completar una semana entera de tu plan, no 7 días seguidos remando. Las insignias que ya tienes se quedan.
- El resumen al terminar dice cuál es la próxima sesión de tu plan y cuándo («Próxima de tu plan: Fondo 30 min, el sábado»), y después qué atributo sube. Sin plan sigue la recomendación por atributo.
- En los días de plan la misión del juego se cambia por una de técnica, así la sesión del plan no compite con otra cosa.
- Los atributos que aún no has entrenado dicen «Sin entrenar aún» y te dejan ver cómo subirlos, en lugar de un 0.

## 0.77.0 · 2026-11-21

Medidas del cuerpo más fiables: zonas de pulso, pulso máximo, FTP inicial y esfuerzo.

- Zonas de pulso coherentes con y sin pulso en reposo. Sin él, la app supone uno típico (el 30 % de tu máximo), así la zona 2 va del 72 al 79 % del máximo y no se mueve unos 20 lpm cuando lo escribes (con 190 de máximo pasaba de 114–133 a 138–151 lpm; ahora de 137–150 a 138–151). Lo mismo para las 5 zonas y los bloques por % de pulso, que ahora dicen el % del máximo que de verdad es. Si al escribir tu pulso en reposo la zona 2 se mueve más de 5 lpm, la app te dice cuánto.
- Pulso máximo por edad con la fórmula de Tanaka (208 − 0,7 × edad) en lugar de 220 − edad, que se quedaba corta a partir de los 40 (a los 60, 166 en vez de 160).
- FTP sin prueba: cada sesión aporta el 95 % de su mejor tramo de 20 min (o el 90 % del de 10 min), no su media con el calentamiento y los descansos, y el FTP estimado es la mediana de tus 3 mejores sesiones recientes, así un día bueno no lo infla.
- Esfuerzo: el que marcas tú y el que sale del pulso se guardan aparte (`rpe` y `rpePulso`). El del pulso se calcula con el TRIMP de Edwards (tiempo en cada zona) y el tiempo en zonas 4 y 5, así las series ya no se diluyen con sus descansos. En el resumen aparece como sugerencia y tú marcas cómo lo sentiste. La adaptación del plan solo sube tus rangos con el esfuerzo que diste tú. Las sesiones de antes conservan su dato y la XP no cambia.
- Pruebas: dos pruebas de pantalla que a veces fallaban con la máquina cargada (la del historial ilegible y la de «Antes de remar») ya no dependen de quién llega antes.

## 0.76.0 · 2026-11-21

Planes que respetan la fatiga.

- El tope de subida semanal de los planes por objetivo ahora mide también la carga planificada (como el TSS), no solo los minutos de trabajo: el trabajo intenso pesa más. La semana que vuelve de una descarga sube como mucho un 5 % sobre la última semana normal, y las semanas con prueba ya no sirven de referencia para la siguiente. Antes la vuelta de la descarga podía subir la carga un 40–50 % de golpe; ahora ninguna semana pasa de 1,15 × la última normal y el ratio agudo:crónico simulado se queda en 1,3 o menos (lo comprueba una prueba nueva con 480 planes).
- Si el siguiente paso no cabe en el tope, el plan avanza igual con un poco menos de volumen (hasta un 20 %) en lugar de quedarse varias semanas en la misma sesión.
- Con 1 o 2 días por semana, la prueba ocupa el lugar de la sesión dura: la semana de la prueba ya no tiene dos sesiones duras.
- Plan hacia una meta (por ejemplo 2000 m): las sesiones escritas en split ahora se reconocen como umbral, series o fondo comparándolas con el split de la meta. Así «nunca dos duras seguidas», el cambio por un fondo cuando vas cansado y las casillas del modo remo funcionan también en estos planes. Los planes ya guardados se reconocen por su calentamiento.
- Antes de una sesión dura o de una prueba van siempre al menos 5 min de calentamiento: si el entrenamiento no los trae, se añade un calentamiento progresivo al principio y la voz explica por qué.
- El asistente de metas parte de tu marca real de los últimos 90 días en esa distancia; si no la hay, de la predicción desde la distancia más cercana que hayas remado (tus 3 mejores, pesando más las recientes), y ya no de la predicción más optimista de todas. La mejora sugerida depende de cuánto remas (6 % si empiezas, 4 % o 2,5 % si ya entrenas, en 8 semanas) y de las semanas del plan, en lugar de un 4 % fijo.

## 0.75.0 · 2026-11-21

Ninguna sesión se pierde por culpa de la app, y la app mide cómo va mientras remas.

- Al terminar, la sesión se guarda **antes** de leer el historial para los récords y el resumen. Si leer el historial falla (por ejemplo, sin memoria con cientos de sesiones), la sesión ya está a salvo y se avisa de que el resumen completo estará en el historial.
- Una versión nueva de la app ya no se activa a mitad de una sesión: espera instalada hasta que la terminas (antes borraba la caché de la versión anterior con la pantalla abierta y los paisajes que se pidieran después ya no estaban).
- Bluetooth: si la consola tarda en contestar, la siguiente consulta se salta en lugar de amontonarse en la cola, así el retraso de los datos ya no crece durante la sesión. Las escrituras lentas (más de 150 ms) quedan anotadas.
- Registro de diagnóstico: los paquetes de la consola van a un búfer binario de unos 30 min (antes, unos 8 min de texto que se escribía más de 10 veces por segundo en pleno remo). El texto solo se arma al descargar. Se guardan el registro y los paquetes de las 3 últimas sesiones, y la descarga los incluye.
- Ajustes › Diagnóstico muestra cuánto tarda un dato de la consola en verse en pantalla (mediana y peor 5 %), los cuadros por segundo de cada vista de la carrera y cómo fue el Bluetooth. Cada sesión lo guarda en `diagnostico`, así que sale en el respaldo. Nada sale del teléfono.

## 0.74.0 · 2026-11-21

La carrera, más fluida en teléfonos de pantalla muy densa.

- La carrera 2D y 3D pinta como mucho a densidad 2 (la realista ya iba a 1,5), igual que las gráficas. En un teléfono de densidad 4, como el CPH2653, pintaba 4 veces más píxeles que a densidad 2 y rendía la mitad, sin que se note la diferencia a la distancia de la remadora.
- Si aun así el teléfono no llega, la densidad baja sola por escalones (2, 1,5 y 1,25) cuando dos tercios de 60 cuadros seguidos van lentos, y vuelve al máximo al cambiar de vista.
- Las variantes de color de los paisajes (invierno, atardecer, tormenta, luna, aurora y dorada) ya no aplican su filtro en cada cuadro y a cada pieza de la orilla: la imagen se colorea una vez y se dibuja la copia.
- Pruebas: la de cuadros por segundo y una nueva de densidad corren también con la pantalla del CPH2653 (densidad 4), y el presupuesto de la primera carga mide los bytes comprimidos, como los sirve GitHub Pages (436 KB; tope 520 KB, con topes para JS, CSS y HTML).

## 0.73.4 · 2026-11-20

El polinesio completo, con ilustraciones nuevas.

- Los 8 rangos del polinesio que faltaban (de Aprendiz a Legendario) estrenan ilustración semirrealista pintada, a juego con el novato nuevo. Conservan su cara, el moño y la pose, y suben según la matriz de progresión: flor en el moño, primer kākau, malo teñido y luego rojo, lanza, lāʻau y leiomano con dientes de tiburón, y el mahiole con capa de plumas en Legendario.
- Generadas con Open Generative AI en modo local (stable-diffusion.cpp con Z-Image Turbo), cada rango a partir de la imagen del novato, e importadas con `tools/ingest-character.mjs`.

## 0.73.3 · 2026-11-20

El polinesio novato, con ilustración nueva.

- El polinesio de nivel 1 (Novato) estrena ilustración semirrealista pintada, en la misma línea que el vikingo y el pirata: moño atado con cordel, lei de hojas de ti, malo de tapa y remo de pala en forma de hoja. Sustituye al recorte borroso de la lámina original.
- Generada con Open Generative AI en modo local (stable-diffusion.cpp con Z-Image Turbo) e importada con `tools/ingest-character.mjs`; el resto de rangos del polinesio no cambia.

## 0.73.2 · 2026-11-11

La bandera de popa, bien puesta.

- En la carrera realista 3D, la bandera va en un asta en la popa, dentro de tu calle y por encima de los remos. Guarda su proporción (el sashimono alto, el gallardete largo) y ondea más rápido cuanto más rápido remas.
- En la vista desde arriba sale de la borda, junto a la popa, ondeando hacia atrás por encima de la vela, en lugar de flotar suelta fuera del bote.
- En la vista desde arriba, la vela de tu bote es más grande, para que se lea su dibujo, y el aro discontinuo pasa por debajo de ella en lugar de tacharla.
- Los mascarones ilustrados (la Piña de Potosí y el espolón de la flota del Rin) se ven más grandes en la proa, porque al ser alargados se perdían.

## 0.73.1 · 2026-11-11

- La XP que se calcula antes de remar ya no suma por error el ajuste del cambio de curva de niveles (salía de más al estimar con sesiones anteriores al 11 de noviembre).

## 0.73.0 · 2026-11-11

Premios de jefe: ya se ganan.

- Al vencer al jefe de los capítulos 1, 2 o 3 ganas, además de la insignia de siempre, la pieza del bote de la clase con la que remabas: la bandera de popa, las palas o el mascarón, y la vela. Aparece en la colección de tu bote y en el aviso de «¡Jefe vencido!».
- Si ya habías vencido a esos jefes, las piezas son tuyas desde ahora, de la clase que llevabas entonces.
- Si cambias de clase, cada pieza es de la clase con la que venciste a su jefe. El polinesio sigue con la insignia sola hasta la revisión cultural de su saga.

## 0.72.0 · 2026-11-11

Premios de jefe, primera tanda: las piezas ilustradas de los capítulos 1 a 3.

- Cada jefe de los capítulos 1 a 3 tendrá su pieza propia para el bote del vikingo, el pirata, el samurái y el romano: una bandera de popa (capítulo 1), unas palas o un mascarón (capítulo 2) y una vela (capítulo 3). Son ilustraciones nuevas, como la Vela de la hafgufa, el Gallardete de la fragata, el Sashimono del rōnin o el Vexillum de Pompeyo.
- La bandera de popa es un tipo de pieza nuevo: ondea en un asta a un lado de la popa, sin tapar a tu remero. No da ventaja, es tu trofeo. La vela y el mascarón dan la misma ventaja que los de su tipo.
- Las piezas aún no se pueden ganar: se conectan a los jefes en la siguiente versión. El polinesio espera la revisión cultural de su saga.

## 0.71.0 · 2026-11-11

Séptima etapa del rediseño del héroe: maestría de clase, para quien rema años.

- Cada clase tiene su propia maestría, del 1 al 10, que sube con las sesiones de 10 min o más remadas con ella: de Aprendiz a Gran maestro. Con 4 sesiones por semana, la maestría 10 llega en unos 15 meses.
- Cambiar de clase no borra nada: cada una guarda la suya, así que probar otra cultura no cuesta lo ganado. Al elegir clase ves la maestría de las que ya remaste.
- Cada nivel de maestría da monedas (50 por nivel: el 10 da 500). Las sesiones de antes cuentan para el nivel, pero las monedas solo se pagan por los niveles alcanzados desde hoy.
- La maestría se ve en la ficha del héroe, con lo que falta para el siguiente nivel.

## 0.70.0 · 2026-11-11

Sexta etapa del rediseño del héroe, primera parte: cada cultura vive su propia saga.

- Los 9 capítulos mantienen sus requisitos, niveles, pruebas y premios, pero la historia y el jefe salen de la mitología o la historia naval de tu clase. El vikingo cruza la red de Rán y le gana la carrera a Naglfar, el pirata se enfrenta a Woodes Rogers, el cazapiratas de 1718, el samurái vence a Yamata no Orochi y el romano llega a Accio.
- Los dioses de culturas vivas no son enemigos: el samurái cruza la tormenta de Raijin y visita el palacio de Ryūjin, no los vence.
- El polinesio sigue con la historia común hasta que su saga la revise alguien de esa cultura, igual que sus títulos.
- Los premios propios de cada cultura llegarán con su dibujo en la segunda parte.

## 0.69.0 · 2026-11-11

Quinta etapa del rediseño del héroe: cada clase tiene una habilidad en carrera que se activa sola cuando remas como lo haría su cultura, sin tocar la pantalla.

- Vikingo: Timonel (2 min de palada un 5 % más larga que tu media, con cadencia de 24 o menos). Con la senda Berserker, Furia del berserker (20 s por encima del 110 % de tu FTP con cadencia de 30 o menos, hasta 2 por carrera con 3 min entre ellas).
- Pirata: ¡Al abordaje! (a menos de 15 m detrás de un fantasma, 15 s un 10 % más fuerte que tu media). Hasta 3 por carrera, compartidas con Mano rápida, con 90 s entre ellas, y no cuenta si te dejaste caer a propósito.
- Samurái: Zanshin (los últimos 250 m con la cadencia estable y sin aflojar). Polinesio: Estrella guía (4 min con el ritmo parejo). Romano: Ritmo del pausarius (3 min con la cadencia de tus 2 primeros minutos).
- Límites del entrenador: vale en carreras y Remo libre, nunca en pruebas ni en sesiones del plan. Paga plano, como mucho 15 m por carrera y dentro de los 40 m de los talentos. La Furia y el Abordaje son de intensidad: con el cuerpo cargado, tras 2 sesiones duras en la semana o sin calentar en los primeros 5 min, descansan y usas la de constancia (Timonel o Estrella guía). Mano rápida pasa a seguir esas mismas reglas.
- La habilidad de tu clase se ve en Héroe › Talentos.

## 0.68.0 · 2026-11-11

Cuarta etapa del rediseño del héroe: dos sendas por clase desde el nivel 20.

- Al llegar al nivel 20 eliges senda, gratis y con cambio libre cuando quieras. Las mejoras 1 y 2 son de toda la clase; la senda cambia las mejoras 3, 4 y la maestría. Tus grados se quedan donde están y valen para la senda que sigas. La senda A son los talentos de siempre, así que si no eliges nada no cambia nada.
- Las sendas B: el vikingo Berserker (una salida furiosa por carrera, XP por las sesiones clave del plan y por fantasmas en carreras cortas), el pirata Intendente (victorias reñidas, botín y Alta mar), el samurái de la Senda de la espada (precisión en tu rango de vatios y remo parejo), el polinesio Remero de carrera (remontada final y regatas ganadas) y el romano Harpax (el arpón de Agripa: metros al adelantar y la Corona naval en Alta mar). Todas quedan igualadas con las demás (unos 50 XP por sesión con el árbol completo) y dentro de los topes de 150 XP y 40 m.
- Los talentos de intensidad (Furia de salida, Remontada y Harpax) siguen los límites del entrenador: descansan con el cuerpo cargado o agotado, con 12 h o más de recuperación pendiente, en las pruebas, en las sesiones del plan, en los días de descanso y cuando ya llevas 2 sesiones duras en la semana. Sin calentar, nada de intensidad en los primeros 5 min; las primeras 4 semanas, una sola activación por carrera; y como mucho 15 m por carrera entre todos ellos.

## 0.67.0 · 2026-11-11

Tercera etapa del rediseño del héroe: cada clase tiene la identidad de su cultura.

- Títulos propios por rango, cargos reales de su flota o su sociedad, junto al número de rango: el vikingo va de Dreng a Einherjar (Jarl es el rango 7), el pirata de Polizón a Leyenda del Caribe, el samurái de Komono a Kensei y el romano de Tiro a Praefectus classis. El polinesio sigue con el rango común hasta que sus títulos hawaianos los revise alguien de esa cultura.
- El vikingo premia la palada larga y potente, que es lo que mide su atributo Fuerza, en vez de contar paladas: Brazos de hacha da XP por kilómetro si tu palada media es al menos tan larga como la habitual, Saga de fuerza si es un 3 % más larga, y Botín de la saga si remas 5 km o más con ella. Remar corto y rápido para sumar paladas ya no da más. Las sesiones anteriores siguen contando como antes, y el vikingo sigue igualado con las demás clases (unos 50 XP por sesión con el árbol completo).

## 0.66.0 · 2026-11-11

Segunda etapa del rediseño del héroe: una curva de niveles pensada para durar 18 meses hasta Legendario.

- Los niveles se miden en sesiones: al empezar sube 1 nivel por sesión, hacia el 40 hacen falta unas 3 y cerca del 80 unas 8. Remando 4 veces por semana con tu plan, Legendario (nivel 80) llega en unos 18 meses y el 90 unos meses después. Antes, el primer mes daba 30 niveles y al final hacían falta 20 sesiones por nivel.
- Nadie pierde nada: el día del cambio conservas tu nivel y lo que llevabas hacia el siguiente. Como la curva nueva pide más XP por nivel, se te suma la diferencia; nunca se quita XP. Las sesiones anteriores siguen contando con la curva de antes.
- Los jefes de la historia también se vencen cumpliendo una semana entera de tu plan, así avanza quien no compite ni hace pruebas.

## 0.65.0 · 2026-11-10

Primera etapa del rediseño del héroe: cada clase usa nombres fieles a su cultura y a su época. Solo cambian nombres, textos y dos dibujos; nadie pierde piezas, talentos ni XP.

- Samurái: la vela de rango pasa a ser el Hinomaru, el disco rojo sin rayos (la bandera con rayos es de 1870). La Gran ola de Hokusai, dos siglos posterior, pasa a ser el Seigaiha, el patrón tradicional de olas en escamas, con dibujo nuevo. Su bote es la kobaya de las flotas de clan.
- Polinesio: el mascarón se llama Kiʻi, como en hawaiano, y su versión dorada pasa a ser de madera de koa y nácar (en la Polinesia no había jade ni oro). La vela Tapa se llama Kapa. El rival Keoni, nombre de la época misionera, pasa a ser Kekoa. Los talentos Travesía y Gran travesía se llaman Más allá del horizonte y Viaje de altura, para no repetir nombres de logros.
- Romano: lo que era de la legión pasa a ser de la flota (Ley de la flota, Boga de la liburna, Escudo y Águila de la flota). La vela legendaria Sol invicto, culto del año 274, pasa a ser Sol Indiges. El talento Pax romana se llama Semana de la flota, para no repetir el nombre de la hazaña. Las insignias de gladiador pasan a ser el Casco de infante de marina y la Corona naval.
- Pirata: el talento Tesoro del capitán se llama Reparto del botín, como en los artículos de los barcos piratas. Lo de corsario pasa a ser de bucanero (Botín del bucanero, Chaleco de bucanero).
- Vikingo: el casco de cuernos, un invento de ópera del siglo XIX, pasa a ser el Yelmo de Gjermundbu dorado.

## 0.64.2 · 2026-11-10

- Probar resistencia explica por qué no se confirmó: si la consola no mandó datos de potencia (por ejemplo, porque no estás remando) o qué nivel sigue informando. El registro de diagnóstico guarda cada prueba con el byte crudo que manda la consola, para ajustar la lectura del nivel en cada modelo.

## 0.64.1 · 2026-11-10

- Probar resistencia (Ajustes > Diagnóstico) ahora espera la respuesta de la consola: avisa «La consola está en resistencia N» cuando el nivel llega, o que no lo confirmó (y que revises la variante) si en 4 s no lo ve.
- La resistencia automática ya no se pierde si la señal se corta justo al cambiar de intervalo: el nivel se guarda y se manda al reconectar. Al desconectar a mano se olvida el cambio pendiente, para no aplicarlo en la próxima conexión.
- El registro de diagnóstico dice cuándo un nivel de resistencia no se pudo pedir.

## 0.64.0 · 2026-11-09

- La laguna tropical se renueva con imágenes realistas: islas volcánicas cubiertas de selva y motus con palmeras sobre una laguna turquesa, cocoteros, una cabaña con techo de pandano, uveros, buganvillas, rocas volcánicas y una canoa con balancín a los lados del canal. En la vista 2D, playa de arena blanca vista desde arriba, agua transparente con el fondo de arena y la luz moviéndose, y espuma donde el agua toca la orilla. Las variantes de atardecer, luna y dorada lo heredan.

## 0.63.1 · 2026-11-08

- La racha del plan sigue la semana flexible: hacer una sesión otro día de su semana ya no la corta. Cada semana tiene tantos descansos como días sin sesión planeada; un día de más sin remar queda pendiente (no suma ni corta) mientras la semana sigue abierta, y solo corta si la semana termina sin hacer esa sesión. Remar fuerte algo que no es del plan en un día de descanso sigue cortándola.

## 0.63.0 · 2026-11-08

Los planes ya no te atan a días concretos: lo que cuenta es hacer las sesiones de la semana.

- Cada sesión del plan tiene un día sugerido, pero cuenta como hecha si la remas cualquier día de su semana (de lunes a domingo), antes o después. Solo se da por perdida cuando acaba la semana sin hacerla. Dos sesiones iguales en la semana piden dos remadas.
- La sesión del día ofrece lo que te falta de la semana, empezando por lo atrasado, siempre que quepa en los días que quedan: una por día, nunca dos duras en días seguidos (aunque no tengas FTP, una dura del plan ayer cuenta) y ninguna dura si vienes cargado.
- Si vas al día y hay margen, hoy descansas, pero puedes adelantar la próxima con un botón. Si ya no hay margen, te dice que la hagas hoy.
- Si quedan más sesiones que días, avisa de cuál se queda fuera esta semana: primero sobran las duras de más (la prueba se respeta) y luego las suaves.
- El plan ya no cambia una sesión perdida de día: la semana flexible la ofrece sola. Y el cansancio ya no cambia por un fondo una sesión dura que adelantaste y ya remaste.
- En Programa, la semana muestra el día en que hiciste cada sesión, «Pendiente, cuando puedas» para las atrasadas y cuántas llevas y cuántos días te quedan.

## 0.62.0 · 2026-11-08

- El fiordo nórdico, el paisaje gratis de la carrera, se renueva con imágenes realistas: un valle en V con montañas nevadas iluminadas por el atardecer y un glaciar al fondo, pinos, abedules otoñales, rocas con musgo, juncos y una casa roja con tejado de hierba a los lados del canal, y una orilla de bosque y piedras en la vista 2D. Las variantes de invierno, tormenta y aurora lo heredan.

## 0.61.3 · 2026-11-07

- El pirata estrena ilustraciones nuevas para sus 9 rangos, de Novato a Legendario: de grumete descalzo con pañuelo a capitán con abrigo, loro, capa roja y, en Legendario, armadura con runas turquesa y bandera. Se ven en la pantalla Héroe, en la lista de niveles y en el retrato de arriba.

## 0.61.2 · 2026-11-06

- El vikingo estrena ilustraciones nuevas para sus 9 rangos, de Novato a Legendario: pasa de joven con hacha a guerrero con casco, escudo y capa de piel. Se ven en la pantalla Héroe, en la lista de niveles y en el retrato de arriba.
- La herramienta que importa personajes sobre fondo verde ajusta el recorte al tono del verde, para que un fondo verde apagado no deje velo alrededor de la figura.

## 0.61.1 · 2026-11-06

- Toca a tu héroe en la pantalla Héroe (el retrato de arriba o la figura grande) y dice una de sus frases con su propia voz. Sirve para oír tu personaje cuando quieras y para comprobar que sus audios están instalados.

## 0.61.0 · 2026-11-05

Cada clase habla con su propia voz.

- Con clase elegida, sus frases de ánimo («Cada palada, un hachazo», «Un romano no se rinde. Nunca»…) suenan con la voz grabada del personaje: el vikingo grave, rasposo y con autoridad; el romano firme y resonante, como un comandante; el polinesio cálido y pausado, como un guía ancestral; el samurái sereno y controlado; el pirata, un capitán cavernoso y amenazante. Los datos (watts, ritmo, tiempo) siguen con la voz de siempre. Si el audio no se puede reproducir, la frase la dice la voz de siempre.
- Las grabaciones se guardan al instalar la app, así que también suenan sin conexión.

## 0.60.0 · 2026-11-05

Tu clase y el juego también hablan (etapa 2 de la voz).

- Con clase elegida, los ánimos de la voz son de tu personaje y se eligen según el momento: de esfuerzo en las series y las metas («Cada palada, un hachazo», «Al abordaje, que se escapan», «Un romano no se rinde. Nunca») y de calma en fondos, recuperaciones, técnica y descansos («Forma perfecta, mente en calma», «Sigue las estrellas, navegante»). No se repiten en la sesión. Sin clase siguen los ánimos de siempre.
- Avisos del juego por voz, como mucho uno cada 5 minutos y nunca en recuperación, pruebas, el trabajo de VO2 o sprints ni los últimos segundos de un esfuerzo. Al empezar se oye el jefe si hoy lo enfrentas, y si no, tu racha. Durante la sesión se oyen los hitos de la hazaña de tu clase (25, 50, 75 y 100 %), «la misión Fiel al plan está cerca» al 75 % de la sesión del plan y, en el último 20 % de una carrera, «Tu rival está a 12 metros. Lo tienes». Las piezas del bote nunca se dicen por voz.
- Al terminar, después de «Sesión terminada», la voz resume el juego: misiones cumplidas, jefe vencido, hito de hazaña, experiencia ganada y si subes de nivel.
- Nueva línea de XP «Atento al entrenador» (+20 XP), una vez por sesión: respondiste a 3 o más correcciones de la voz volviendo a tu rango en menos de 20 segundos. No cuenta en las pruebas.

## 0.59.0 · 2026-11-05

La voz del entrenador habla según el tipo de sesión (etapa 1 de la voz).

- Al empezar, la voz dice para qué es la sesión y cómo debe sentirse: «Fondo de 40 minutos. Debes poder hablar mientras remas. Hoy gana quien se contiene», «Umbral, 3 series. Incómodo pero sostenible», «VO2, 5 series. Duras de verdad»… Cada tipo tiene su guion: fondo, recuperación, umbral, VO2, sprints, técnica, gasto calórico, metas de distancia y pruebas.
- Serie a serie: «Serie 3 de 5», con frase propia en la penúltima y la última («Última. Todo lo que queda»), «Mitad» en las series de 90 s o más y «Prepárate» a 10 s del final del descanso. Tras una serie de umbral o VO2 dice cómo fue («Buena serie, 2 05 de media. Suelta brazos, respira») y tras un sprint, su pico de watts.
- Las correcciones van con el foco de cada tipo: en un fondo o una recuperación nunca pide apretar («Demasiado fuerte para recuperar. Suelta»); en umbral avisa si sales muy fuerte el primer minuto; en VO2 calla en las 2 primeras series si vas por encima y luego pide dosificar; en técnica dice tu cadencia y la meta; en el descanso de los sprints, que descanses de verdad. Los calentamientos y descansos ya no se corrigen, y la misma corrección se repite como mucho una vez por minuto. Si el pico de los sprints cae más de un 15 % dos veces seguidas, lo avisa.
- Al terminar dice si se cumplió el propósito: «Fondo bien hecho: 88 por ciento en rango», «VO2 terminado: 4 de 5 series en rango», «Pico de 640 watts, 9 por ciento de caída al final».
- Menos voz donde estorba: el parcial va cada 1000 m en fondo y técnica, y no se dice en series cortas, VO2, sprints ni recuperación. Los ánimos de cada 4 minutos son consejos del tipo de sesión («Relaja hombros y manos», «Vuelta lenta: el doble de tiempo que la palada») y no suenan en VO2, sprints ni pruebas.
- La voz ordena lo que dice en tres capas: datos, correcciones y ánimos. Lo importante corta lo menos importante, una corrección suena como mucho cada 20 s y un ánimo cada 3 min, y en los últimos 10 s de un esfuerzo duro solo suena la cuenta atrás.
- Nuevo en Ajustes › Durante el entrenamiento: «Cantidad de voz», con Completa (por defecto), Entrenador (datos y correcciones) o Solo datos.
- A la mitad de una meta, la voz también dice cuánto te queda a tu ritmo, y en un fondo avisa si remas a más de 24 paladas por minuto.

## 0.58.1 · 2026-11-05

- En 3D, los botes de las calles de los extremos vuelven a inclinarse hacia el punto de fuga, pero el remero va recto encima: la barca y el remero se pintan por separado, así el remero ya no se ve aplastado.

## 0.58.0 · 2026-11-05

- En la carrera 3D y 2D, las palas de tu colección se ven en la barca realista: tus remos llevan la pintura de la pieza (los escudos vikingos, las calaveras piratas, la laca roja samurái, las olas talladas polinesias o los rayos de la legión) en cada momento de la palada.

## 0.57.0 · 2026-11-05

Las velas de la colección se ven en la carrera.

- En la carrera 3D, cada bote realista lleva a proa una vela cuadrada con el emblema de su vela: los 25 emblemas de las cinco colecciones, de las franjas del norte al sol invicto, y los legendarios animados (brasas que suben, estrellas que titilan, el sol que gira). La tela ondea con el avance, más rápido cuanto más rápido vas.
- Tu bote lleva su vela opaca y a un lado, para que no tape a tu remero, y un aro blanco discontinuo sobre el agua: se reconoce sin depender del color. Si tienes mascarón, se ve en la proa.
- En 2D, la vela se ve tumbada, ondeando detrás de la popa, con el emblema a la vista.

## 0.56.0 · 2026-11-04

Colección de bote por clase (etapa 15).

- Cada clase tiene su colección de 8 piezas en Héroe › Tienda: 5 velas con emblema de su cultura, un mascarón de proa (y su versión dorada) y unas palas de remo. Las 5 clases siguen la misma escalera: la vela clásica es gratis, la vela de rango se gana en el nivel 20 y el mascarón en el 40, las palas, la vela de taller y la épica se compran (600, 1200 y 2200 monedas) y la vela legendaria y el mascarón dorado se ganan con la hazaña de clase.
- Hazañas de clase (1000 XP nominales y 300 monedas): 75 000 paladas (vikingo), 60 fantasmas vencidos (pirata), 400 minutos técnicos (samurái), 750 km (polinesio) y 10 semanas del plan cumplidas (romano). Cuenta todo tu historial; quien ya la cumplía la cobra en su siguiente sesión.
- El bote de cada clase guarda su propio equipo, así que al cambiar de clase no pierdes nada. Las velas de color siguen a la venta y valen para cualquier bote. La que tenías elegida sigue puesta.
- En la carrera, los rivales de Alta mar llevan la vela épica de su clase y los legendarios, la legendaria.
- Cada pieza da una ventaja pequeña en las carreras contra fantasmas, con un tope de 25 m por carrera entre todas y nunca en las pruebas. Las velas dan de 5 a 15 m de salida según su escalón, y la legendaria suma un efecto de su clase. El mascarón da un 1 % más de distancia en los primeros 2 min (el dorado, un 2 %) y las palas, 1 m cada 100 paladas. Las velas de color dan de 4 a 12 m de salida.
- Tienda de ventajas revisada: pasan de 6 a 12 y se ofrecen 6 cada semana (antes 4), y cada una se puede comprar en lote de 3 por el precio de 2,5. Las de siempre son más fuertes: Salida adelantada 20 m, Viento de cola 3 %, Segunda oportunidad hasta 15 m, Estandarte +25 XP y 10 monedas, y el Mapa baja a 40 monedas. Las nuevas son Corriente favorable, Segundo aire, Cuerno de guerra, Botín del corsario, Bitácora del capitán y Talismán de la clase.

## 0.55.0 · 2026-11-04

Botes, remeros y remos realistas en la carrera.

- En la carrera 2D y 3D, tu bote y los rivales llevan el remero, la barca y los remos realistas de su clase, renderizados en Blender: vikingo, pirata (pañuelo rojo y barba negra), samurái (kimono índigo y hachimaki), polinesio (pareo y collar de flores) y romano (túnica roja y casco de bronce con cresta). Cada barca lleva la madera y la franja de su clase; mástiles, velas y adornos se siguen dibujando encima.
- La palada se ve como en un bote de dos remos de verdad, revisada con el entrenador: brazos rectos mientras empujan las piernas, el tronco abre cuando las manos pasan las rodillas y los codos se doblan al final, por detrás del tronco y a la altura del mango; las manos agarran el puño de su remo, se cruzan a mitad de palada y la muñeca va plana. En la recuperación, brazos, tronco y asiento, por ese orden, y la pala se pluma al salir del agua.
- En la vista 3D los botes de las calles laterales se inclinan hacia el centro siguiendo la perspectiva de la pista.
- Las imágenes de cada clase se descargan la primera vez que sale un bote de esa clase (mientras, se ve el bote dibujado de antes); las de tu clase se guardan para usarlas sin conexión.

## 0.54.1 · 2026-11-04

- La app pesa ~730 KB menos al instalarse: solo se precargan las miniaturas de la tienda y el fiordo gratis. Cada paisaje de pago (la laguna y los cinco de la colección) se descarga al comprarlo, y al abrir la app si ya lo tenías, para correr sin conexión.

## 0.54.0 · 2026-11-04

Cinco paisajes nuevos para la carrera.

- En Héroe › Tienda hay cinco paisajes propios para comprar con monedas, cada uno con su fondo 3D, su orilla con piezas y su costa vista desde arriba en 2D: Cañón del desierto (700), Lago de otoño (1100), Lago de los cerezos (1500), Bahía glaciar (2100) y Costa mediterránea (2700).
- Los paisajes de la tienda salen ordenados por precio, del fiordo gratis al más caro.
- Las imágenes nuevas se guardan para usarlas sin conexión. Se renderizan en Blender con `tools/blender/paisaje/coleccion`.

## 0.53.0 · 2026-11-04

Racha del plan.

- La racha cuenta ahora días seguidos cumpliendo el plan: un día de plan con su sesión terminada y un día de descanso respetado (sin remar o con remo suave) suman. Remar fuerte en un descanso o saltarse la sesión de un día de plan la cortan; un día de plan que aún no has hecho no la corta mientras dure el día. Fuera del calendario del plan vale remar ese día, como antes.
- Con esa racha se calculan la voluntad (+0,5 por día, hasta 7), el bono de XP de racha, los talentos romanos (Ley y Marcha de la legión) y el requisito de «Mar abierto» (4 días seguidos cumpliendo el plan).
- Las sesiones anteriores al 4 de noviembre conservan su racha de días seguidos remando: no cambia la XP ya ganada.

## 0.52.0 · 2026-11-04

Rendimiento y accesibilidad (etapa 14).

- La carrera se pinta como mucho a 60 cuadros por segundo en 2D y a 30 en 3D y realista, y la realista dibuja a una resolución de 1,5× como máximo: en un teléfono de 120 Hz gasta la mitad o menos.
- La carrera no se pinta si queda fuera de la pantalla (al bajar en Entrenar) ni detrás del modo remo; vuelve sola al verse.
- Contraste: los botones rojos con texto (Terminar) usan un rojo más oscuro (en alto contraste, texto negro), y en el tema claro el verde del estado y el ámbar de «favorito» se leen mejor. Las subpestañas del Héroe se anuncian como pestañas.
- Pruebas nuevas en CI: presupuesto de rendimiento (primera carga, cuadros por segundo, 2 h simuladas sin fugas) y accesibilidad con axe-core en tres temas, más la letra mínima de 14 px en el modo remo. Los pasos de la prueba de 30 min en el teléfono están en el README.

## 0.51.1 · 2026-11-04

- Hoy: cuando la única fila del plegable es el aviso de riesgo, dice «Un aviso antes de empezar» en vez de «0 retos para sumar más».

## 0.51.0 · 2026-11-04

Pulso y métricas (etapa 13).

- Una sola zona 2 en toda la app: del 60 al 70 % de tu reserva de pulso si das tu pulso en reposo (campo nuevo en Ajustes › Pulso y zonas), o de tu pulso máximo si no. El aviso de «pulso alto» en los fondos, el gráfico «Mi motor» y los bloques por % de pulso usan la misma.
- Pulso máximo: el más alto que alcanzas en tus sesiones (media de 5 s, sin picos sueltos) en vez de 220 − edad, en cuanto llega al 92 % de lo que da tu edad. Ajustes avisa si es «estimado» u «observado»; el que escribes a mano manda.
- El FTP también baja: Hoy propone repetir la prueba a las 6 semanas y bajar el FTP cuando 3 de tus últimas 4 sesiones fuertes se quedan cortas (a lo que de verdad sostuviste, como mucho un 15 % menos). El FTP estimado ya no se infla con un 500 m: solo cuentan sesiones de 10 min o más.
- Desacople medido solo en el tramo principal estable (sin calentamiento ni enfriamiento); el fondo se alarga solo con 40 min estables. La recuperación de pulso a 60 s se toma tras el último bloque de trabajo y se compara con sesiones del mismo tipo.
- Antes de remar (opcional, debajo de Empezar): «¿Cómo dormiste?» y «¿Algún dolor o malestar?». Dormir mal o una molestia pasan la sesión dura a suave; con dolor o malestar, descanso. La variabilidad del pulso (RMSSD del calentamiento) también cuenta si baja del 80 % de lo normal en ti.
- «Índice de VO₂» en vez de VO₂máx: es para compararte contigo. 1 kJ ≈ 1,2 kcal. Bandas UT2, UT1, AT, TR y AN con sus watts y su split. Los watts de la RW200 no se comparan con un Concept2 (lo explica la ayuda del FTP).
- Prueba FTP 20 min con arranques en el calentamiento y consejo de reparto por voz.

## 0.50.0 · 2026-11-04

Misiones, talentos, monedas y atributos (etapa 12). Rige desde el 4 de noviembre (las semanales, desde el lunes 9); lo anterior no cambia, así se conservan monedas, compras, XP y títulos.

- Misiones con peso: 3 diarias de unos 90 a 110 XP cada una (una de tu plan, una de técnica o ritmo y una de juego, nunca dos casi iguales) y 4 semanales de 200 XP (plan, técnica, rival de la semana y la de tu clase).
- Técnica nueva, con la fórmula del entrenador: potencia pareja palada a palada (±8 %) y cadencia estable en ventanas de 30 s, por encima del 55 % del FTP; si el bloque pide cadencia, solo cuenta a esa cadencia. 0,6 por minuto hasta 30 min y +3 con el 70 % de la sesión pareja.
- Atributos: en pantalla, lo de las últimas 6 semanas (pueden bajar); el acumulado da los títulos.
- Clases igualadas: unos 50 XP de talentos por sesión con el perfil típico de cada clase. El Triunfo romano se gana con 4 sesiones o al llegar a tu meta semanal de km (con un aviso único).
- Monedas: la mitad por sesión y por constancia; las misiones dan 1 por cada 40 XP. Colección nueva: 6 paisajes (de 600 a 3000) y 5 velas para tu bote (de 400 a 2500).
- Los puntos de talento que ya no caben en tu árbol se cambian por monedas (150 cada uno).

## 0.49.0 · 2026-11-04

Datos que escalan y publicación (etapa 11).

- El historial ya no carga cada segundo remado para listarse: las muestras de cada sesión van en su propio almacén (base de datos versión 3, con la mudanza automática al abrir la app) y las sesiones tienen un índice por fecha.
- Las sesiones se leen una vez y se guardan en memoria hasta que guardas, borras o restauras algo; los récords de cada sesión y el estado del héroe se calculan una sola vez.
- La gráfica en vivo dibuja solo el tramo nuevo de cada segundo, sobre un eje de 5 minutos que avanza de minuto en minuto, y ya no lee los colores del tema en cada dibujo.
- Todos los ajustes están en un registro (`src/ajustes-guardados.js`) con su tipo, su valor por defecto y si van en el respaldo. El respaldo ahora incluye los rivales de referencia, el fantasma a tu medida y la vista de la carrera.
- Respaldo con formato 2 (cada ajuste con su tipo); los de antes se convierten solos. Restaurar va en una sola transacción y las sesiones dañadas no se traen.
- Service worker: solo guarda respuestas completas (ni errores ni trozos de vídeo), sirve imágenes y vídeos desde la caché primero y ya no descarga los vídeos de la vista realista si tu héroe es de otra clase.
- La versión se escribe en un solo lugar (`src/version.js`), este CHANGELOG aparte y un flujo de publicación documentado en el README.

## 0.48.0 · 2026-11-04

- Rivales justos, historia por nivel y metas largas (etapa 9).

## 0.47.0 · 2026-11-04

- Planes bien calibrados (etapa 8).

## 0.46.4 · 2026-11-03

- Pulidos de interfaz (microcopia, podio, ejes, estimaciones y estados vacíos).

## 0.46.3 · 2026-11-03

- Escalas de letra y radios en tokens; mínimo 14 px al remar.

## 0.46.2 · 2026-11-03

- Un hogar por contenido y navegación más clara.

## 0.46.1 · 2026-11-03

- Héroe y Progreso sin dorado repetido ni avisos apilados.

## 0.46.0 · 2026-11-03

- XP por carga y por cumplir el plan (etapa 6).

## 0.45.2 · 2026-11-03

- La meta del reto en vivo no aplasta el título en pantallas estrechas.

## 0.45.1 · 2026-11-03

- App.js dividido por pantalla, código en src/ y marca en assets/marca/ (etapa 5).

## 0.45.0 · 2026-11-03

- Fatiga sin falsa alarma, retos según el tipo de sesión y % en rango honesto.

## 0.44.1 · 2026-11-03

- Avisos de talento que se apagan, Estandarte honesto y «4 clases» en 4 carreras.

## 0.44.0 · 2026-11-03

- Modo remo usable y arreglos rápidos (etapa 3).

## 0.43.2 · 2026-11-03

- «Seguir remando» al recuperar una sesión (D6).

## 0.43.1 · 2026-11-03

- Etapa 2, no perder sesiones.

## 0.43.0 · 2026-11-03

- Auditoría de diseño, colores con un solo significado, menos avisos y navegación más clara.

## 0.42.3 · 2026-11-02

- Números grandes que caben en su casilla.

## 0.42.2 · 2026-11-02

- Utilidades de pantalla en ui.js y lógica del respaldo en respaldo.js, con pruebas.

## 0.42.1 · 2026-11-02

- Pausas guardadas, sin segundos en 0 W al seguir, meta exacta, datos protegidos y pruebas en cada PR.

## 0.41.1 · 2026-11-01

- Distancia según watts, como los fantasmas, y sin victoria en carreras reparadas sin meta.

## 0.25.0 · 2026-10-28

- Atributos por entrenamiento y semana de héroe.

## 0.24.0 · 2026-10-28

- Caminos claros para subir de nivel y guía de atributos.

## 0.23.0 · 2026-10-28

- Rediseño para OnePlus 13, identidad «travesía», datos avanzados y animaciones.

## 0.22.0 · 2026-10-28

- Correcciones de la auditoría de diseño, UX y casos extremos.

## 0.21.2 · 2026-10-28

- Detalles en la tarjeta Hoy; perfil verde sin rango y rayado sin tiempo fijo.

## 0.21.1 · 2026-10-28

- Esfuerzo calculado con el pulso; se pregunta solo sin pulso.

## 0.21.0 · 2026-10-28

- Inicio guiado, tarjeta Hoy con Empezar y FTP automático.

## 0.20.0 · 2026-10-28

- Detalle de entrenamientos y fantasmas en Remo libre.

## 0.19.9 · 2026-10-28

- Entrenamientos base por nivel y pestaña Planes más limpia.

## 0.19.8 · 2026-10-28

- La ficha muestra lo que dan tus talentos.

## 0.19.7 · 2026-10-28

- Pestaña Niveles del héroe y Golpe de hacha más suave.

## 0.19.6 · 2026-10-28

- Talentos nuevos por clase con números fijos.

## 0.19.5 · 2026-10-28

- Nuevo logo, escudo de tripulación.

## 0.19.4 · 2026-10-28

- Correcciones de la pasada de QA en vertical y horizontal.

## 0.19.3 · 2026-10-28

- Repara sesiones con metros falsos y la barra semanal ya no se sale.

## 0.19.2 · 2026-10-28

- Textos de parciales en una línea y etiquetas sin encimarse.

## 0.19.1 · 2026-10-28

- Carrera legible en vertical y horizontal, reloj y distancia blindada.

## 0.19.0 · 2026-10-28

- Carrera contra fantasmas más clara y viva.

## 0.18.0 · 2026-10-28

- Siempre 3 rivales por dificultad y referencias amarillas en tu carril.

## 0.17.0 · 2026-10-28

- Tripulación por FTP y dificultad Bahía, Costa y Alta mar.

## 0.16.0 · 2026-10-28

- Modos Remo libre y Por objetivo en Entrenar.

## 0.15.0 · 2026-10-28

- Asistente de plan por objetivo y entrenamientos agrupados.

## 0.14.0 · 2026-10-28

- Pantalla principal limpia, vista previa de rivales, XP estimada, radar y recomendaciones.

## 0.13.0 · 2026-10-28

- Talentos activos en la carrera y tienda de ventajas.

## 0.12.1 · 2026-10-27

- Talentos por clase y rivales de otras clases.

## 0.12.0 · 2026-10-27

- La app pasa a llamarse Rower.

## 0.11.1 · 2026-10-27

- Diarias a la mitad de XP y sin armario.

## 0.11.0 · 2026-10-27

- Misiones y bonos de experiencia según el diseño del usuario.

## 0.10.0 · 2026-10-27

- Personajes ilustrados en la app y nueva experiencia por distancia.
