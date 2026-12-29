---
name: qtts-visual
description: Aplicar la estética visual de QTTs al crear o modificar pantallas, componentes e interacciones de esta app.
---

# QTTs: guía visual

Usá esta guía al trabajar en la interfaz de QTTs. El archivo de producto `QTTs _ MVP del juego.md` sigue siendo la fuente de verdad para las reglas del juego; esta Skill cubre solo presentación e interacción visual.

## Identidad

- Nombre exacto: **QTTs**. Subtítulo: **¿Qué tan tico sos?**. Textos en español costarricense con voseo.
- Fondo azul profundo `#00215E`; superficies en capas `#072B73`, `#0E378A` y `#16439E`. Texto blanco y texto secundario `#C7D6FA`.
- Rojo `#CE1126` para la acción principal, con borde inferior oscuro `#8F0A19`. Azul secundario para acciones alternativas. Oro `#F5A623` para progreso, puntos, pistas y énfasis.
- Títulos, preguntas y puntajes en Boogaloo; cuerpo, botones y campos en Capriola; IDs y contadores en Space Mono. Mantener alternativas legibles cuando las fuentes no carguen.
- Tarjetas con esquinas de 20–28 px, bordes finos `#264B99` y espaciado basado en 4/8 px. Botones táctiles con borde inferior de 4 px y desplazamiento de 2 px al pulsar.
- Yigüirro visible y contenido en su propia área. Su animación no debe tapar texto ni controles. Respeta `prefers-reduced-motion`.

## Adaptación de pantallas

- **Inicio:** cabecera pequeña, mascota en medallón circular, insignia de niveles, titular, explicación breve, franja de tres rasgos y botón rojo de inicio.
- **Partida:** cabecera, mascota pequeña con mensaje, contador y progreso dorado, pregunta dentro de tarjeta azul, campo integrado en la frase cuando se completa, pista resaltada, acciones abajo. La partida debe caber en la altura visible cuando sea razonable; en pantallas reducidas compactar espacios y tipografía sin ocultar controles.
- **Fin de racha:** mascota en medallón dorado, titular y nivel, tarjeta de puntaje y respuesta, botones rojo y azul.
- **Mantenimiento:** cabecera propia, acceso al catálogo, búsqueda, filtros por estado y vistas lista y tablero. Agrupar ambas vistas por los cinco niveles; en el tablero son columnas con el nivel en el encabezado, y en lista son secciones verticales. Permitir arrastrar tarjetas entre niveles con mouse o tacto; el cambio queda pendiente de Guardar cambios. Al tocar la tarjeta se abre su ficha de edición en un panel superpuesto. Cerrar con botón, Escape o clic fuera devuelve a la vista sin perder filtros ni posición. En escritorio las tarjetas aprovechan el ancho disponible; en móvil el formulario ocupa casi toda la pantalla.
- Tablets y escritorio conservan la composición centrada del juego y aprovechan más ancho en el mantenimiento. Verificar móvil estrecho, tablet y escritorio al cambiar layouts.
- En monitores altos, reunir la mascota y el contenido de inicio/resultado en un bloque centrado verticalmente; ampliar medallón, titulares, texto, tarjetas y botones. Evitar que el panel flexible deje una franja vacía grande entre mascota y contenido. La partida también debe crecer en ancho y escala tipográfica cuando hay espacio.

## Referencias

El sistema original está en [references/design-system-source.md](references/design-system-source.md). Algunas rutas de componentes mencionadas allí pertenecían al prototipo y no existen en esta app: adaptar la intención visual a los componentes reales.

Para detalles de composición, consultar solo la pantalla relevante: [inicio](references/inicio.html), [partida](references/partida.html), [fin de racha](references/fin-de-racha.html), [mantenimiento Kanban](references/mantenimiento-kanban.html). La [versión anterior de mantenimiento](references/mantenimiento.html) se conserva como antecedente.
