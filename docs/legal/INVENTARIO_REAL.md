# Inventario técnico de QTTs para revisión legal

Fecha de inspección: 18 de diciembre de 2026. Evidencia de código y configuración no sensible. Este archivo no es una política pública ni confirma obligaciones jurídicas.

## Funciones y datos observados

| Área | Hecho verificado | Evidencia |
| --- | --- | --- |
| Invitado | Una racha persistente guarda UUID, snapshot de preguntas, pasos, respuestas enviadas, pistas, resultado, puntaje, fechas e identificador de navegador. No crea cuenta ni inventario de Quco. | `app/api/start/route.ts`, `app/api/answer/route.ts`, `lib/persistent-run.ts`, migraciones de rachas y métricas |
| Cuenta | Registro por correo, contraseña y nombre, verificación de correo, recuperación y sesión. Las rachas se vinculan al ID de cuenta. La mejor racha e historial de 20 partidas se consultan en perfil; accesorio seleccionado se guarda en `player_profiles`. | `amplify.jsonc`, `app/account/page.tsx`, `app/api/profile/route.ts`, `lib/persistent-run.ts` |
| Ranking | No hay ruta, tabla ni publicación de ranking nacional o provincial. No se recoge provincia del perfil. El campo provincia de la carta existe solo como dato opcional de render y en el laboratorio local con datos ficticios. | búsqueda de rutas y migraciones; `lib/profile-card.ts`, `app/mascota-lab/Lab.tsx` |
| Tarjeta | Se renderiza en el navegador desde dibujo y logo locales. No se carga a un servidor ni se crea URL pública. Puede compartirse mediante el menú del dispositivo; Facebook/X reciben solo URL del juego. No hay contador de intentos de compartir. | `components/QucoCard.tsx`, `lib/profile-card.ts` |
| Editor | Catálogo persistente; edición de preguntas, respuestas, pistas y contextos; acceso de backoffice en servidor. | `app/editor`, `app/api/catalog/route.ts`, migración de catálogo |
| Dashboard | Visitas, rachas y retorno D1/D7; detalle diario con ID de navegador, nombre y correo de cuentas para el usuario autorizado. Sin ranking público. | `app/analytics`, `app/api/analytics/day/route.ts`, `lib/backoffice.ts` |

## Navegador y almacenamiento

| Tecnología | Datos y finalidad observada | Duración observada |
| --- | --- | --- |
| Cookie `qtts_visitor` | UUID seudónimo, HTTP-only, SameSite Lax, Secure en producción. Vincula visitas y rachas. Se crea automáticamente en `/api/visit` o `/api/start`. | maxAge de 365 días, `lib/analytics.ts` |
| Cookies de autenticación | El SDK almacena sesión en cookie. Nombres y duración exactos dependen del proveedor y requieren inspección del navegador/configuración efectiva; no se imprimieron valores. | no confirmado |
| localStorage / sessionStorage | No hay uso directo en el código QTTs inspeccionado. El SDK podría usar almacenamiento interno; comprobar en navegador con cuenta de prueba. | no confirmado |
| Service worker / Cache Storage | `qtts-shell-v3` guarda portada y recursos estáticos. No intercepta API. No hay limpieza de cachés antiguos en `activate`. | sin vencimiento explícito, `public/sw.js` |
| Métricas | `/api/visit` se llama automáticamente en portada y cuenta. `visitor_days` une UUID, ID de cuenta opcional y fecha. | sin borrado definido en migraciones |
| Límite de solicitudes | HMAC de IP por acción y minuto en `request_limits`. No almacena IP en texto plano en la tabla. | sin borrado definido |

## Backend, acceso y exposición

- `runs`, `run_requests`, `request_limits`, `visitor_days`, `player_profiles` y `question_catalog` usan RLS y permisos de rol de servicio en migraciones. Las rutas públicas responden con vistas de juego y no devuelven correo, IP ni ID de navegador en la respuesta de partida. El UUID de racha sí viaja al cliente porque identifica la partida.
- El dashboard y el editor requieren identidad de backoffice en servidor. `/api/analytics/day` sí devuelve correo de cuentas al backoffice; no debe describirse como dato público. La protección depende de la validación de usuario actual y de los IDs de cuenta autorizados.
- La puntuación persistente se calcula y actualiza en backend con bloqueo de fila y comprobación de nivel. La ruta portátil firmada se usa cuando no hay backend y no debe alimentar un futuro ranking.
- La configuración local declara Amplify Gen 3 y entornos `preview`/`production`. La región de perfil local `qtts` es `us-east-2`; confirmar la región asignada en AWS Settings y las regiones efectivas de alojamiento, base, correo, logs y copias. No se inspeccionaron secretos ni datos personales.
- No hay scripts de publicidad, píxeles ni SDK de analítica de terceros en el código propio inspeccionado. No hay pagos.

## Pendientes de verificación operativa y legal

1. Confirmar responsable legal, dirección y contacto público; política de edad/representante; bases y finalidades; destinatarios y subencargados; acceso transfronterizo; eventual registro ante PRODHAB.
2. Confirmar nombres/duración de cookies del proveedor, configuración de logs/CDN y retención real, copias de seguridad, correo transaccional y acceso del personal. No se consultaron logs ni registros personales.
3. Establecer conservación y borrado de rachas, respuestas, visitas, límites y cuentas; procedimiento de acceso/rectificación/supresión, validación proporcional de identidad y tratamiento de copias.
4. Resolver la captación automática de métricas antes de publicar un consentimiento opcional. Actualmente no hay opción de rechazo o revocación. Un UUID de navegador no debe llamarse anónimo.
5. Definir opt-in versionado, separado y revocable para cualquier ranking antes de crear tablas o exponer resultados. La carta local no implica publicación en ranking.

Los documentos `TERMINOS.md`, `PRIVACIDAD.md` y `COOKIES_Y_ALMACENAMIENTO.md` permanecen borradores privados. No hay rutas públicas hacia ellos ni se usan para recabar consentimiento real.
