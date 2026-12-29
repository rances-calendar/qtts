# Métricas de QTTs

Aplicá `migrations/20261218120000_usage_analytics.sql` a la misma base de datos del backend antes de publicar este código. La migración agrega el identificador anónimo de navegador a las rachas, registra una visita por navegador y día, y crea la consulta agregada del panel. Sin ella, las rachas del backend no podrán iniciarse porque faltará la columna nueva.

El panel se abre desde `/backoffice` después de iniciar sesión con el correo confirmado `herrerarances182@gmail.com`. La API y la página comprueban esa identidad en el servidor; no se pide una clave adicional. `AMPLIFY_BACKEND_URL` y las credenciales AWS del servidor deben seguir configuradas como para el juego actual.

Los totales de rachas incluyen las que ya existían en `runs`. Las visitas y la retención empiezan cuando se publica la captura de visitas; no se pueden reconstruir las personas que visitaron antes. Un navegador que borra cookies o usa otro dispositivo recibe otro identificador. Las visitas de una cuenta quedan marcadas como tales, pero la unidad de conteo del panel sigue siendo el navegador para conservar la continuidad de invitados.

La retención D1 y D7 mide si un navegador volvió exactamente uno o siete días después de su primera visita, entre cohortes que ya tuvieron tiempo de cumplir ese plazo. Las fechas usan `America/Costa_Rica`. No se guardan direcciones IP ni agentes de usuario en las tablas de métricas.
