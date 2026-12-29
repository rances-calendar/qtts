# Hoja de ruta posterior al MVP: auditoría técnica local

Estado revisado el 18 de diciembre de 2026. Este documento describe el código; no es una política de privacidad ni una decisión jurídica.

## Ya existe

- Las rachas se guardan en `runs` y las respuestas se puntúan en el servidor. La función SQL bloquea la fila, comprueba el nivel y evita que una respuesta repetida cambie el puntaje. Una respuesta incorrecta termina la racha. La ruta portátil firmada existe para desarrollo sin backend; no debe servir como fuente de marcas públicas porque un token anterior puede reutilizarse.
- El historial de las cuentas consulta sus 20 rachas recientes y la racha terminada con más niveles completados (puntaje como desempate). La selección de accesorio se valida en servidor contra el máximo de niveles completados de esa cuenta; el invitado no tiene inventario ni perfil.
- El editor ya mantiene el catálogo persistente con acceso de backoffice y permite editar el contexto gratuito. El dashboard existente cuenta visitas, rachas y retorno D1/D7, con detalle diario. No se creó un segundo dashboard.
- No existe ranking nacional o provincial. Tampoco existen provincia de perfil, apodo público, consentimiento de ranking ni evento de intento de compartir. No se deben inferir provincias de la IP ni publicar nombres o marcas antes de establecer el opt-in.

## Datos y acceso

- `qtts_visitor` es una cookie HTTP-only, SameSite Lax, de un año. Contiene un UUID aleatorio y se relaciona con `visitor_days` y `runs.visitor_id`. Se crea en `/api/visit` y `/api/start`. Es seudónima, no anónima en sentido estricto.
- `visitor_days` guarda identificador de navegador, identificador de cuenta opcional y fecha local. `runs` guarda identificadores, snapshot de preguntas, pasos, respuestas y puntajes. `run_requests` guarda también texto de respuestas. `request_limits` guarda HMAC de IP por ventana de un minuto; el secreto HMAC no se debe exponer.
- El código no guarda IP ni user agent en tablas de métricas, pero la plataforma, CDN y servicios AWS pueden generar logs con IP. Revisar configuración real de logs y retención en la región asignada antes de cerrar el texto legal. No se leyeron logs ni registros personales durante esta auditoría.
- La autenticación usa cookies de sesión del proveedor. El detalle diario del dashboard puede devolver nombre y correo de cuentas al usuario autorizado. El servidor comprueba correo e ID de la cuenta autorizada para las rutas de backoffice.
- `amplify.jsonc` declara entornos `preview` y `production` separados. El archivo no fija región ni muestra destinatarios o configuración de logs; hay que confirmarlos en AWS Settings y en la consola del proyecto sin consultar registros personales.
- No hay plazo de borrado para `runs`, `visitor_days`, `run_requests` ni `request_limits` en las migraciones examinadas. Hace falta definirlo y automatizarlo antes de prometer retenciones.

## Pendientes dependientes de la revisión legal

- Esperar `docs/legal/PROMPT_CODEX.md` y los borradores legales. Preparar consentimiento específico separado de términos, opciones rechazables y revocables, y derechos de acceso/supresión según instrucciones revisadas. No publicar borradores como políticas definitivas.
- Revisar si la analítica actual de visitas necesita consentimiento previo. Actualmente se activa al entrar en portada o cuenta. No se añade captura de intentos de compartir hasta resolver esa base.
- Ranking: definir apodo, provincia voluntaria y opt-in explícito y revocable antes de crear tablas o endpoints. Validar las marcas solo desde rachas persistentes del servidor, nunca desde datos enviados por el cliente o tokens portátiles.
- Confirmar responsable, contacto, menores, base jurídica, retenciones, destinatarios, transferencias y eventual registro ante PRODHAB con Rances y asesoría legal.

## Rendimiento

- El catálogo y los snapshots ya evitan consultar una pregunta distinta al avanzar; `runs` y `visitor_days` tienen índices para las consultas actuales. La carta se genera en el navegador a 1080 × 1350 desde un dibujo y logo locales y no llama a IA ni crea imágenes en el servidor.
- La previsualización de la carta reutiliza el mismo canvas que se convierte en PNG. En móviles de poca memoria conviene medir la carga al mostrar historiales largos y mantener la carta bajo demanda si aparece un problema real.
