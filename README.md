# QTTs

**¿Qué tan tico sos?** es un juego de preguntas en Next.js y TypeScript. Se puede jugar como invitado o crear una cuenta para guardar el historial de rachas.

## Desarrollo local

```sh
npm install
npm run dev
```

Abrí http://localhost:3000. Para verificar los cambios, corré `npm test` y `npm run build`. En este equipo Windows, el build necesita WebAssembly:

```powershell
$env:NEXT_TEST_WASM='1'
$env:NEXT_TEST_WASM_DIR=(Resolve-Path node_modules/@next/swc-wasm-nodejs).Path
npm run build
```

Sin `AMPLIFY_BACKEND_URL`, el juego usa una racha cifrada portátil para desarrollo local. Ese modo no guarda historial. En Amplify, el servidor guarda las rachas y respuestas en la base de datos, puntúa en una transacción y evita sumar dos veces un envío repetido. Hay límite de frecuencia por IP.

## Preguntas y mantenimiento

El catálogo está en `content/questions.json`: 268 fichas activas y cuatro de demostración en borrador. El Excel aprobado está en `outputs/qtts-preguntas/preguntas-sugeridas-con-niveles-y-modos.xlsx`. El importador reproducible es `scripts/import-reviewed-questions.py` y requiere Python con `openpyxl`.

El editor en `/editor` agrupa por nivel en lista y tablero, permite mover fichas, abrirlas, editar variantes y guardar. El acceso a operaciones internas empieza en `/backoffice` y requiere iniciar sesión con el correo confirmado `herrerarances182@gmail.com`. La autorización se comprueba en el servidor para cada pantalla y API. Para usarlo localmente con el backend, copiá `.env.local.example` a `.env.local`, configurá `QTTS_RUN_SECRET` y la conexión del backend, y reiniciá el servidor. Los cambios guardados se escriben en `content/questions.json` cuando se usa el catálogo local.

En Amplify, las fichas se guardan en la tabla privada `question_catalog` y las rachas nuevas leen los cambios guardados. Una edición en `preview` no modifica el archivo local ni el Excel. Las demás cuentas de jugadores no dan acceso al mantenimiento ni a la analítica.

Cada racha sortea hasta 20 preguntas base distintas por nivel entre **todas** las activas y toma una variante de cada ficha. Una base acertada no se repite dentro de la racha. Al perder y empezar otra, el sorteo se reinicia.

## Cuentas

En `/account` se puede crear una cuenta con correo y contraseña de al menos 12 caracteres, confirmar el correo, iniciar sesión y recuperar la contraseña. Al entrar con cuenta, `/` lleva al perfil; «Jugar otra racha» inicia una partida nueva directamente. La portada de invitado aparece solo sin sesión. `/como-jugar` explica reglas, puntuación, contexto y pistas. El perfil muestra a Quco, permite elegir accesorios desbloqueados al completar 20, 40, 60, 80 y 100 niveles, y guarda la elección en la cuenta. También muestra las últimas 20 rachas y permite descargar o compartir una tarjeta de la mejor marca, calculada entre todas las rachas finalizadas de la cuenta. Solo las rachas iniciadas después de entrar quedan vinculadas a esa cuenta. Las rachas de invitado no se pueden reclamar luego. El ranking nacional y provincial incluye la mejor marca de cada cuenta y las rachas publicadas por invitados.

## Ranking de invitados

El ranking nacional y provincial incluye cuentas e invitados, ordenados por puntos y con posiciones compartidas en los empates. Cada cuenta conserva una sola mejor marca. El invitado publica desde el resultado con un apodo único y su provincia; la tarjeta también incorpora esos datos.

La publicación toma el puntaje del servidor, admite una sola entrada por racha y limita a cinco solicitudes por IP por minuto. Los apodos se reservan entre cuentas e invitados. No requiere aceptar métricas ni crea un perfil o inventario. El identificador de racha funciona como credencial del invitado y nunca se expone en el ranking público.

El ranking público requiere aplicar `migrations/20261228200000_guest_ranking.sql` con el siguiente despliegue. En `npm run dev`, sin backend, los invitados pueden guardar sus rachas portátiles en un ranking de prueba del equipo: SQLite en `.local-data/ranking.sqlite`, excluido del despliegue. Las marcas se conservan al reiniciar y nunca se envían a producción. Usá Node 24; para probar un build local con `npm start`, activá `QTTS_LOCAL_RANKING=1` explícitamente. En producción sin backend, el ranking queda indisponible en lugar de guardar datos localmente.

`npm test` verifica la publicación local y las reglas SQL del backend con Postgres en memoria (PGlite). Después del build, `node scripts/check-guest-ranking.mjs` comprueba el flujo de navegador con una base efímera local, sin llamadas a AWS; guarda capturas en `outputs/guest-ranking-validation/`.

Con el servidor de desarrollo activo en `localhost:3000`, `node scripts/check-local-ranking.mjs` verifica una partida portátil real, el formulario, el guardado y la recarga del ranking local. Elimina únicamente la marca creada para esa prueba y deja capturas en `outputs/local-ranking-validation/`.

## Amplify de pruebas

La app `qtts` está en `us-east-2`. La URL pública de `preview` es https://preview-uyy7--qtts.amplify.app. Producción está publicada en https://quetanticosos.com (alias https://qtts.amplify.app), con autenticación y datos separados de pruebas. El despliegue `qnobx6iy7a` incorpora el ranking de invitados y la migración `20261228200000_guest_ranking`.

Para desplegar cambios en pruebas:

```powershell
$env:AWS_PROFILE='qtts'
$env:AWS_REGION='us-east-2'
aws amplifygen3 deploy -e preview --app qtts --profile qtts --region us-east-2
```

`preview` tiene autenticación y base de datos administradas. Las tablas de rachas, respuestas y límites de frecuencia tienen seguridad por filas y permisos solo para el rol del servidor. El navegador recibe una clave pública para autenticación, no permisos de lectura sobre esas tablas. `QTTS_RUN_SECRET` está configurado como secreto del entorno y se usa para ocultar las IP en el límite de frecuencia. No subás secretos a `public/` ni a variables `NEXT_PUBLIC_`.

La URL y el código de interfaz son públicos para quien visite el sitio. Los costos dependen del uso real y de los servicios asociados; revisá el consumo en AWS Billing y configurá presupuesto y alertas antes de ampliar el grupo de testers.

## Arte y diseño

La identidad oficial está en [docs/BRAND.md](docs/BRAND.md). El logo maestro es `public/brand/qtts-logo.png`; `components/BrandLogo.tsx` centraliza su uso en las pantallas. Los iconos cuadrados de la PWA son derivados centrados del mismo PNG. Quco es el nombre del yigüirro. La tarjeta descargable usa el PNG local y el dibujo existente, sin depender de imágenes remotas.

El yigüirro aprobado está en `yiguirro-modular.svg`, con copia pública en `public/yiguirro-modular.svg`. Para cambiarlo, reemplazá ese archivo conservando los IDs de las piezas; los estados y accesorios se prueban en `/mascota-lab`. La guía visual vigente está en [.agents/skills/qtts-visual/SKILL.md](.agents/skills/qtts-visual/SKILL.md). Los estilos de la app están en `app/design.css`.
