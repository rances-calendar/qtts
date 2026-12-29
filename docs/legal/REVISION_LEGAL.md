# QTTs — Revisión jurídica documental y condiciones de publicación

**Fecha:** 18 de diciembre de 2026.  
**Resultado:** borradores revisados contra fuentes oficiales costarricenses, sujetos a los puntos de esta lista. No constituyen dictamen profesional ni certificación de cumplimiento. El código, la base de datos, las configuraciones de infraestructura, los proveedores y los flujos reales de QTTs no fueron auditados; se debe contrastar cada afirmación antes de hacerla pública.

## Hallazgos y decisiones previas

| Materia | Revisión y medida | Estado |
| --- | --- | --- |
| Responsable e información al usuario | Ley 8968 art. 5: identificar al responsable legal y su dirección, existencia de bases, finalidad, destinatarios y acceso, obligatoriedad, consecuencias, tratamiento y derechos antes de recoger datos. | Falta confirmar identidad/dirección y canal de privacidad; no inventar ni publicar información personal sin aprobación. |
| Consentimiento | Art. 5 y Reglamento: consentimiento expreso y documentado, específico y separado del contrato. Recabar autorización voluntaria para publicación en ranking y de forma separada para cada finalidad no esencial, sin casillas premarcadas. | Verificar los flujos de registro, invitado y ranking, incluidas IP/logs e identificadores. |
| Minimización y derechos | Arts. 6–7 y Reglamento: minimizar datos, corregir o suprimir los que proceda, eliminar cuando ya no sean necesarios; atender solicitudes gratuitas de acceso/rectificación/supresión según art. 7 en cinco días hábiles. | Establecer plazos y procedimiento real de atención y borrado, incluidas copias de respaldo. |
| Seguridad y confidencialidad | Arts. 10–11. Revisar controles técnicos y organizativos, roles, acceso a los datos, registro seguro de consentimiento y procedimientos de incidentes. | Pendiente prueba técnica. No declarar seguridad absoluta. |
| Ranking público | Apodo y provincia pueden identificar directa o indirectamente a alguien. Mostrar al usuario los campos exactos y permitir no publicar. Art. 21: confirmar con PRODHAB o abogado si el propósito y naturaleza de la base de ranking entra en el deber de inscripción por distribución, difusión o comercialización. No asumir que toda base debe inscribirse ni que toda clasificación está exenta. | Bloqueante antes de publicar el ranking si aplica. |
| AWS, terceros y transferencia | Art. 14 prevé autorización válida y expresa al transferir datos, sujeto a reglas y excepciones. Hosting por cuenta del titular no es automáticamente una cesión; determinar roles, condiciones contractuales y subencargados, regiones y acceso desde otros países. Documentar qué tratamiento y transferencias ocurren realmente. | Amplify es el proveedor reportado, pero región, base, autenticación, logs y otros servicios no confirmados. |
| Menores | Ley 10238 y Ley 8968: protección especial cuando los datos permiten identificar a una persona menor de edad y consentimiento expreso del representante legal en supuestos aplicables. No asumir que declarar una edad mínima de 13 años basta. Recomiendo inicialmente aplazar cuentas/rankings identificables de menores hasta definir y validar un flujo de autorización, y revisar datos que se recojan en el modo invitado. Evitar perfilado publicitario de menores. | Decisión y flujo pendientes. No introducir sin aprobación una edad mínima o recoger fecha de nacimiento exacta. |
| Cookies/caché/PWA | No se verificó una obligación general de un banner publicitario por caché técnica sola. Inventariar cookies, storage, caché, logs y scripts. Si hay tecnología personal no esencial, opt-in granular revocable, aceptar/rechazar igual de accesible y sin impedir jugar. Para datos personales técnicos, resolver tratamiento conforme al art. 5 en vez de presumir exención. | Pendiente inventario real. |
| Propiedad intelectual | Conservar solo recursos propios, licenciados o autorizados; revisar memes, imágenes, audio, citas y derechos de marca/personas. Canal de reclamación. | Auditoría de activos por realizar. |
| Compras y monetización | Ley 7472 y reglamento de comercio electrónico: antes de pagos, condiciones de transacción, identificación del comerciante, precio total, moneda/impuestos, confirmación, reclamación y derechos aplicables, incluidos retracto/reembolso según corresponda. | No introducir condiciones de compra ni anuncios como si estuvieran activos. |

## Fuentes oficiales consultadas

- [Ley 8968 — Protección de la persona frente al tratamiento de sus datos personales, texto oficial](https://sinalevi.go.cr/ResultadosNormativa/Informacion?param1=70975&param2=85989&param3=1) (arts. 5–7, 10–11, 14 y 21). [Publicación de La Gaceta](https://inec.cr/wwwisis/documentos/Gaceta/Ley_8968_DatosP.pdf).
- [PGR — dictamen sobre consentimiento informado y reglamento 37554-JP, art. 2(f)](https://www.pgrweb.go.cr/DOCS/DICTAMENES/1/P/D/2020-2029/2020-2024/2022/156D15.HTML).
- Reglamento: [revocación del consentimiento](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/D/2010-2019/2010-2014/2012/12270/ECA63.HTML) y [eliminación de datos](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/D/2010-2019/2010-2014/2012/12270/ECA75.HTML).
- [Ley 10238 — protección de imagen, voz y datos personales de menores](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/L/2020-2029/2020-2024/2022/17CE2/151A54.HTML) y [dictamen PGR sobre alcance de la protección](https://www.pgrweb.go.cr/DOCS/DICTAMENES/1/P/D/2020-2029/2020-2024/2022/1556E8.HTML).
- [Reglamento a Ley 7472 — comercio electrónico, condiciones](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/C/2010-2019/2010-2014/2013/127B0/168377.HTML), [identidad del comerciante](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/C/2010-2019/2010-2014/2013/127B0/168373.HTML) y [precio final](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/C/2010-2019/2010-2014/2013/127B0/168384.HTML).

## Criterio de salida

1. Codex completa el inventario a partir del repositorio y configuración real; si no puede verificar un punto, lo marca pendiente.
2. Rances confirma identidad legal de responsable, dirección/contacto público, política de edad, finalidades, retención y destinatarios efectivos; consulta a abogado costarricense/PRODHAB sobre inscripción y flujos de menores/transferencia.
3. Ajustar textos a los hechos, probar derechos y controles, aprobar versión definitiva y fecha. El borrador no se publica ni se usa para obtener consentimiento real hasta entonces. Preparar versión beta que describa lo actual, no solo futuras funciones; comprobar y reducir la captación de datos desde ya.
