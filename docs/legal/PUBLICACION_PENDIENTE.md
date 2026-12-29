# Publicación de documentos legales: revisión previa

Estado: preparado para completar con Rances; **no publicado**. Fuente: los tres archivos del ZIP recibido el 18 de diciembre de 2026 y el inventario técnico de QTTs. La aprobación general indicada por Rances no rellena los campos marcados entre corchetes ni valida afirmaciones sobre funciones que aún no existen.

## Datos que deben figurar en la versión pública

1. Nombre legal del responsable y dirección de contacto que se autoriza a publicar.
2. Correo público para soporte, reclamaciones y ejercicio gratuito de derechos. Confirmar si será uno o varios canales y quién los atiende.
3. Fecha efectiva y número de versión de la copia final.
4. Decisión aprobada sobre edad y tratamiento de datos de menores; flujo de representante si aplica.
5. Plazos reales de conservación y procedimiento de supresión para cuenta, rachas, respuestas, visitas, identificador de navegador, límites de solicitudes, logs y copias de respaldo.
6. Proveedores y destinatarios efectivos, regiones de alojamiento y acceso, soporte, correo y logs; confirmar el alcance de transferencias y la base jurídica indicada por la asesoría.
7. Decisión sobre eventual registro ante PRODHAB y sobre el ranking. Actualmente no existe ranking ni opt-in de publicación.

## Diferencias entre los borradores y el producto actual

- `COOKIES_Y_ALMACENAMIENTO.md` promete que la analítica no esencial está desactivada por defecto y que se puede rechazar o revocar. Hoy `/api/visit` crea `qtts_visitor` automáticamente en portada y cuenta, y `/api/start` también puede crearla. No hay botón de rechazo ni revocación, ni registro versionado de consentimiento. Hace falta implementar y probar ese flujo o aprobar un texto jurídico distinto que describa el tratamiento actual con su fundamento.
- `PRIVACIDAD.md` y `TERMINOS.md` describen un ranking hipotético. No hay ranking público, provincia de perfil ni publicación de marcas. La versión pública debe describir el estado real y marcar una eventual incorporación como cambio futuro.
- El borrador de privacidad afirma un proceso para atender derechos y retirar resultados, pero no existe todavía canal público confirmado ni mecanismo operativo de acceso/supresión. No se debe prometer un botón de borrado o retirada que no exista.
- La tabla de cookies es un ejemplo con campos `[CONFIRMAR]`. El inventario real en `INVENTARIO_REAL.md` identifica una cookie de métricas propia, sesión de autenticación y caché PWA; duración exacta de cookies del proveedor y logs aún requieren verificación.
- La privacidad dice que las cuentas y los datos de menores se tratarán bajo salvaguardas futuras. Registro y juego invitado ya están activos; la redacción final debe abordar ese hecho.

## Preparación para publicación

- Mantener `TERMINOS.md`, `PRIVACIDAD.md` y `COOKIES_Y_ALMACENAMIENTO.md` como fuente privada de revisión. Preparar copias públicas versionadas solo cuando los datos anteriores estén confirmados.
- Crear rutas de términos, privacidad y almacenamiento con accesos visibles desde portada, cuenta y perfil; probar móvil y teclado. Añadir aceptación de términos separada de decisiones opcionales, sin casillas premarcadas.
- Probar que rechazar analítica opcional no impide jugar, que la revocación deja de registrar visitas nuevas y que una versión nueva pide decisión nueva. Mantener el identificador técnico mínimo de racha necesario para anti-reintentos separado de métricas.
- Verificar rutas, contenido y controles en local; después publicar en beta con autorización de Rances. La publicación en producción requiere indicación separada.
