# Encargo para Codex: integrar la mascota en la app

Integra en esta app el yigüirro del prototipo adjunto. Revisa primero la estructura y las convenciones del proyecto. Usa `yiguirro-demo.html` como referencia del comportamiento, dibujo y controles de prueba, y `yiguirro-modular.svg` como fuente vectorial. Esta es la versión visual aprobada. Los archivos de pruebas anteriores no forman parte de esta entrega.

## Comportamiento

- Estados: `espera`, `acierto`, `fallo`, `record` (nuevo récord). No hay estados de `victoria` ni `casi`.
- En espera: respiración y parpadeo; cada cierto tiempo, una acción aleatoria entre mirar alrededor, consultar su alita y rascarse la cabeza.
- Acierto: saltito y alas abiertas. Fallo: baja, muestra enojo breve, sacude la cola y vuelve a espera. Nuevo récord: celebración más alta con tres estrellas.
- Respeta `prefers-reduced-motion`: muestra el estado estático cuando esté activo.
- Mantén las animaciones y las proporciones de esta versión aprobada durante la integración.

## Accesorios

Los accesorios son capas SVG independientes sobre el personaje. Deben seguir el movimiento de la cabeza o del cuerpo sin duplicar las animaciones. Se desbloquea uno cada 10 niveles, hasta el nivel 100. Equipa solo un accesorio a la vez:

| Nivel | Accesorio | ID del prototipo |
| --- | --- | --- |
| 10 | Lentes redondos | `lentes` |
| 20 | Gorra roja | `cap` |
| 30 | Gafas de sol | `gafas` |
| 40 | Chonete | `chonete` |
| 50 | Cadena dorada | `cadena` |
| 60 | Pañuelo azul y blanco | `panuelito` |
| 70 | Audífonos | `audifonos` |
| 80 | Casco rojo | `casco` |
| 90 | Medalla | `medalla` |
| 100 | Corona dorada | `corona` |

La gorra, el chonete y el casco cubren la plumita superior. La corona es abierta y puede dejarla visible. Conserva los puntos de anclaje de los accesorios de cabeza al mover la cabeza.

## Integración

1. Extrae el SVG, CSS y lógica de `yiguirro-demo.html` a componentes o archivos acordes con el proyecto. Evita un `iframe` y evita insertar el HTML entero en la app.
2. Conecta el estado del personaje con los eventos reales del juego: espera, respuesta correcta, respuesta incorrecta y nuevo récord. Cuando termine una animación de resultado, vuelve a espera.
3. Conecta el accesorio al nivel desbloqueado o al accesorio equipado según las reglas existentes de la app. No inventes persistencia ni reglas de invitado: usa las del proyecto y documenta cualquier dato que falte.
4. Conserva una forma sencilla de probar manualmente los cuatro estados y los diez accesorios en desarrollo.
5. Verifica que se vea y funcione en móvil y escritorio, que no tape el puntaje ni los controles y que las animaciones se puedan repetir varias veces seguidas.

Entrega los archivos cambiados, explica dónde se conectan los eventos del juego y resume las pruebas realizadas.
