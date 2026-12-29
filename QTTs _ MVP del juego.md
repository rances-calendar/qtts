# Qué vamos a lanzar

**QTTs** es el nombre del juego y de la marca. **¿Qué tan tico sos?** va como subtítulo en la portada y en las tarjetas compartibles. Juego móvil de rachas sobre palabras, dichos y humor de Costa Rica. Se juega desde un enlace, sin instalar ni registrarse; la web es instalable. La primera versión busca que la gente rejuegue y comparta, sin duelos, energía, pagos ni límite de partidas.

# Partidas y puntaje

Cada racha empieza en el nivel 1. Un fallo termina la partida; no se conserva una partida para retomarla después. Se guardan resultados, no un nivel desde el cual continuar. La temporada inicial tiene 100 niveles en cinco bloques: 20 muy fáciles, 20 fáciles, 20 medios, 20 difíciles y 20 muy difíciles. El servidor sortea el orden dentro de cada bloque y una variante activa por pregunta. Cada pregunta base aparece como máximo una vez por racha. Diez preguntas con cuatro variantes dan 40 presentaciones posibles, no 40 niveles. El banco y la dificultad se editan; si un bloque tiene más de 20 preguntas activas, la partida toma una muestra. Si cambia el largo o el puntaje de la competición, conviene separar temporadas.

Un acierto sin pista vale 3 puntos; con pista vale 1. Un fallo suma 0. La dificultad no multiplica el puntaje. Diez aciertos sin pista son 30; diez con dos pistas son 26. Máximo de lanzamiento: 300 puntos. Si se falla en el nivel 50: «Llegaste al 50 · 49 correctas». La pantalla muestra respuesta, puntos, récord cuando corresponda, Otra racha y Compartir. Al completar el 100 hay pantalla de victoria.

# Editor privado de preguntas

Una ficha por pregunta base con dificultad, borrador/activa y variantes. Cada variante define su enunciado, pista, respuesta correcta y variantes aceptadas; puede llevar imagen propia o autorizada. Cuatro modos disponibles, no obligatorios: completar palabra (letras visibles), completar frase (espacio en blanco), escribir respuesta, selección múltiple (opciones y correcta). Previsualizar en móvil antes de publicar. En respuestas escritas, ignorar diferencias de caja, espacios accidentales y tildes omitidas sin confundir ñ con n; las variantes regionales se aprueban en el editor. Revisar el vocabulario con personas de distintas edades y provincias.

# Rankings y cuentas

Ranking nacional y por provincia, ordenado por puntos calculados por el servidor. El invitado juega sin cuenta y puede publicar una marca dando apodo y provincia; en partidas distintas puede usar otros apodos. Validar apodos únicos (también al reservar uno para cuenta) y una sola publicación por racha. Añadir protección de frecuencia para no llenar el ranking de entradas repetidas. Una cuenta conserva historial y una sola mejor marca: mejora su posición al superar el récord y puede bajar cuando otros lo superan. El correo no es público. Avisos de ranking para registrados que los activen: caída dentro del top diez o salida de él, con máximo de un aviso diario sumando ambos rankings. El correo de ranking se puede entregar en la primera actualización si retrasa el lanzamiento.

# Mascota y tarjeta compartible

Una mascota de perfil por cuenta registrada; propuesta visual: un yigüirro. Completar 20, 40, 60, 80 y 100 niveles desbloquea accesorios persistentes y elegibles; corona en el 100. El invitado no tiene mascota propia, inventario ni accesorios guardados. En la tarjeta de esa racha se dibuja temporalmente el personaje con el accesorio del mayor hito completado, más apodo, provincia, nivel y puntaje. Si falla en 50, muestra el accesorio de 40. La tarjeta se descarga y comparte; el enlace de juego debe ser fácil de copiar. Camiseta con nombre: opcional, no condición de lanzamiento.

# Infraestructura y decisiones abiertas

Next.js y TypeScript para la PWA; mantener reglas del juego y migraciones SQL separadas del proveedor. Comparar AWS Amplify Gen 3 (piloto) contra Netlify + Supabase (alternativa conocida). Validar y puntuar en el servidor sin enviar el banco de respuestas al navegador. Para la primera prueba del alojamiento, usar datos ficticios: inicio de racha como invitado, respuesta con y sin pista, envío repetido sin doble puntaje, registro y réplica del ranking por provincia, tarjeta y prueba gradual de concurrencia en un entorno de ensayo.

Cada pregunta permite una pista, sin límite total por racha y sin acumular pistas para otras preguntas. Los bloques de dificultad cambian cada 20 preguntas. En el ranking, quienes tengan los mismos puntos comparten el mismo puesto; no hay criterio de desempate. Fuera de la primera versión: duelos, chat, energía, anuncios y compras.

Para las primeras pruebas alojadas, usar Amplify Gen 3 con entornos separados de pruebas (`preview`) y producción. Probar instalación de la PWA y funcionamiento en teléfonos después de publicar el entorno de pruebas; publicarlo no equivale a lanzar producción.

# Dirección visual de la interfaz

Diseñar primero en vertical para teléfono. Fondo azul bandera, texto blanco y botones principales rojos. Paleta inicial: fondo #002B7F, blanco #FFFFFF, botón #C8102E y sombra roja #8E0B24; celeste y dorado como acentos de progreso y premios. Botones grandes, redondeados, con un borde inferior grueso que baja al tocar. Una pregunta por pantalla, marcador arriba y una acción principal visible. Inspiración Duolingo en el ritmo, la reacción inmediata y la legibilidad, no en copiar pantallas, personaje o marca. Distinguir acierto/error con icono y texto, no solo color; respetar movimiento reducido.

Pantallas de referencia: inicio con «Jugar» sin cuenta, racha y pista, resultado con tarjeta, ranking nacional y provincial, perfil con accesorios y editor privado. Para el personaje, los hitos y las animaciones, ver [Mascota y arte del juego de cultura tica](https://chatgpt.com/space/page_1e18b825278881918ea61802dacad839).

# Primera entrega para Codex

Construir una rebanada completa en Next.js y TypeScript antes del banco de 100 preguntas. Usar AWS Amplify Gen 3 para el piloto privado y conservar reglas, migraciones SQL y lógica de puntaje separadas del proveedor. Netlify + Supabase queda como alternativa si el piloto no cumple. No activar servicios de pago ni publicar el piloto por defecto. Empezar por una racha local con preguntas de ejemplo y un yigüirro provisional reemplazable. Después integrar el ranking persistente, el editor y el arte final; ninguno bloquea esa primera entrega.

- Implementar racha de invitado con preguntas ficticias y los cuatro modos, sorteo de variantes al iniciar y un fallo cierra la racha.

- Validar en el servidor los 3/1/0 puntos y evitar que reintentar una petición cuente dos veces. Probar ranking nacional y provincial, apodos únicos y una mejor marca por cuenta.

- Generar una tarjeta estática por racha para invitados sin crearles mascota. Añadir inventario y selección de accesorios solo a perfiles registrados.

- Usar un dibujo provisional hasta tener los SVG del brief. La animación no bloquea el avance ni la descarga.

- En el entorno de pruebas de Amplify, verificar en dos teléfonos que se puede abrir desde un enlace e instalar; medir latencia y errores con rachas simultáneas, no solo visitas.
