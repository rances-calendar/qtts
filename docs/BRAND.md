# QTTs | Identidad oficial v1

Aprobación de Rances: 17 de diciembre de 2026. Esta guía se aplica a la interfaz y a los materiales visuales. Complementa el sistema de diseño de Stitch existente; no modifica el MVP, las reglas ni el alcance técnico.

## Nombre y logotipo

- Marca, producto y nombre de aplicación: **QTTs** (Q, T, T en mayúsculas y s minúscula).
- Subtítulo oficial: **¿Qué tan tico sos?** Mantener signos y tilde. No sustituir por otra frase ni cambiar la capitalización de QTTs en textos.
- Archivo maestro aprobado: `public/brand/qtts-logo.png`, PNG RGBA transparente, resolución 1672 × 941. Es la propuesta horizontal con la bandera ondulada arriba, letras blancas con relieve rojo y azul, y el subtítulo incorporado.
- El PNG es el original exacto elegido, no un SVG vectorial. No redibujar, vectorizar automáticamente, recolorear, estirar, añadir efectos, quitar el subtítulo ni utilizar los monogramas exploratorios sin nueva aprobación.

![Logo oficial de QTTs](../public/brand/qtts-logo.png)

## Aplicación del logo

Centralizar la referencia y el renderizado en un componente reutilizable, por ejemplo `BrandLogo`. Conservar relación de aspecto, transparencia, margen y contraste; usar `object-fit: contain` y dimensiones responsivas. Texto alternativo: «QTTs — ¿Qué tan tico sos?». No duplicar el subtítulo al lado de una imagen que ya lo contiene.

- Portada/inicio y pantallas de bienvenida: lockup completo, visible y con aire suficiente.
- Navegación y pantallas de juego: versión de escala menor del mismo archivo cuando aporte identidad sin competir con el nivel, el puntaje o la pregunta. Si no cabe con legibilidad, usar QTTs como texto en lugar de recortar el logo o repetirlo innecesariamente.
- Resultados, tarjeta descargable y pantallas de victoria: incorporar el logo completo como firma, dejando protagonismo a la marca del jugador y a Quco. Verificar la exportación de la tarjeta sin depender de una imagen remota.
- Pantallas de registro, perfil, ranking y mantenimiento: aplicar el mismo sistema visual a medida que estén disponibles, sin construir funcionalidades que no correspondan a esta entrega.
- Metadatos PWA y de página: nombre QTTs, descripción «¿Qué tan tico sos?». Si se requiere actualizar los iconos PWA, derivar versiones cuadradas 192 y 512 px conservando el original completo centrado con margen sobre el azul de la marca, sin distorsión ni recorte. No presentar ese recurso provisional como un nuevo isotipo aprobado. Verificar el manifest y seguir respetando sus iconos maskable si existen.

## Mascota

**Quco** es el nombre oficial de la mascota (capital Q, resto minúscula). No usar QUCO, Quko, otro apodo ni «la mascota» como nombre público de forma sistemática. Quco es el yigüirro de QTTs, un personaje curioso, simpático y un poco presumido. No modificar su ilustración o accesorios existentes en este trabajo.

- Incorporar su nombre en las pantallas, instrucciones y textos de interacción donde resulte natural. Ejemplos: «Quco te reta», «¡Eso, mae!», «Quco tiene una pista para vos», «¡Quco está celebrando tu racha!», «Otra racha con Quco».
- No repetir el nombre en cada frase ni personificar acciones que el juego no tenga implementadas. Mantener el voseo costarricense, mensajes cortos y tono divertido.
- Invitado: Quco aparece como personaje del juego y en la tarjeta de esa racha, con el accesorio correspondiente si existe; no crearle mascota, perfil ni inventario persistente.
- Registrado: Quco puede acompañar su perfil y los accesorios desbloqueados según el MVP. No introducir un nuevo sistema de desbloqueo, puntuación, energía ni registro en esta tarea.
- Conservar las animaciones existentes. Las reacciones no deben bloquear el juego ni depender solo del color; respetar `prefers-reduced-motion`.

## Sistema visual de Stitch

Mantener la dirección ya aprobada: arcade táctil, orgullo tico, azul bandera como fondo, rojo para acciones, blanco para texto y dorado cálido para logros y pistas. La identidad no debe sentirse como una aplicación corporativa ni como una copia de otro juego.

| Uso | Color |
| --- | --- |
| Fondo profundo | #00215E |
| Superficie baja / media / alta | #072B73 / #0E378A / #16439E |
| Acción roja / relieve | #CE1126 / #8F0A19 |
| Texto principal | #FFFFFF |
| Texto secundario | #C7D6FA |
| Premios, puntos y pistas | #F5A623 |
| Éxito / error | #15803D / #BA1A1A |

Tipografía: Boogaloo para títulos, puntajes destacados y preguntas; Capriola para interfaz y formularios; Space Mono para contadores y números tabulares. Botones con borde inferior de 4 px y gesto de presión, tarjetas redondeadas (20–28 px), diseño móvil prioritario. Mantener los componentes y tokens del documento Stitch del repositorio; este kit no los reemplaza.

## Instrucción para Codex

1. Leer esta guía y el sistema de diseño existente. Inspeccionar el repositorio antes de hacer cambios.
2. Instalar el archivo exacto `public/brand/qtts-logo.png`. Localizar los logos provisionales y referencias a nombres anteriores; sustituirlos en las pantallas presentes. Unificar el logo y los textos, incluyendo tarjetas descargables, metadatos y PWA cuando corresponda.
3. Aplicar Quco como nombre oficial coherente, conservando el personaje actual, la lógica del juego y el diseño de Stitch.
4. Revisar inicio, juego, resultado y descarga a tamaño móvil y escritorio. Verificar que la tarjeta exportada incluya la marca; que se lea la Q, las dos T, la s y el subtítulo; que no haya desbordes ni imágenes duplicadas. Probar tamaños compactos y movimiento reducido.
5. Ejecutar las pruebas existentes y el build. Informar los archivos modificados y el resultado. No reestructurar el MVP, implementar otros módulos, activar cobros ni desplegar a producción. No cambiar `preview` sin indicación de Rances.

## Regla duradera

Agregar a las instrucciones del repositorio (por ejemplo, AGENTS.md si existe) una referencia a esta guía sin sustituir las instrucciones actuales: «Para cualquier pantalla, texto, tarjeta o asset de producto, seguir docs/BRAND.md y el sistema de diseño Stitch. El nombre de la app es QTTs; su subtítulo es ¿Qué tan tico sos?; su mascota es Quco. El único logo aprobado es public/brand/qtts-logo.png. No cambiar esos elementos sin aprobación de Rances».
