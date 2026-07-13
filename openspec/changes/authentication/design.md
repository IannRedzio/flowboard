## Context

FlowBoard termina el Milestone 0 con un monorepo funcional, NestJS exponiendo únicamente `GET /health`, Next.js con una página inicial mínima y Prisma conectado a PostgreSQL sin modelos de dominio. Authentication es la primera capacidad de producto y debe convertirse en la base segura para todos los endpoints privados de milestones posteriores.

El cambio cruza backend, base de datos, frontend, testing y CI. La solución debe mantener el Milestone 1 pequeño: una única aplicación web, una API NestJS y PostgreSQL, sin clientes móviles, OAuth, Redis ni autorización por workspace. La autoridad sobre autenticación permanecerá en NestJS; Next.js sólo ofrecerá la experiencia web y una protección server-side que consulta esa autoridad.

Restricciones principales:

- El navegador accede a la API a través de `/api` en el mismo origen de Next.js.
- Los tokens no pueden quedar accesibles para JavaScript.
- Toda sesión debe poder revocarse inmediatamente desde PostgreSQL.
- Los endpoints futuros deben quedar privados por defecto.
- Integration y E2E tests deben ejercitar PostgreSQL real y migraciones reales.
- El contrato de errores y los mensajes visibles deben estar en español, con códigos técnicos en inglés.

## Goals / Non-Goals

**Goals:**

- Implementar registro, login, logout idempotente y consulta del usuario autenticado.
- Persistir sesiones opacas revocables con una expiración absoluta de 7 días.
- Proteger contraseñas con Argon2id y reducir diferencias temporales para emails inexistentes.
- Establecer una política backend default-deny mediante un `AuthGuard` global.
- Transportar la sesión mediante una cookie `HttpOnly` host-only con atributos dependientes del entorno.
- Proteger mutaciones con JSON, un header fijo y validación exacta de `Origin`.
- Aplicar rate limiting básico en memoria a registro y login.
- Proteger `/app` server-side y conservar la sesión después de recargar.
- Verificar el comportamiento mediante unit, integration y E2E tests reproducibles en local y CI.

**Non-Goals:**

- JWT, access tokens, refresh tokens o credenciales almacenadas en el frontend.
- Expiración por inactividad, `lastUsedAt` o renovación deslizante.
- OAuth, recuperación o cambio de contraseña, verificación de email, MFA o magic links.
- Nombre, avatar, roles, preferencias, perfiles o modelos de workspace.
- Administración de sesiones, cierre de todas las sesiones o tokens para aplicaciones móviles.
- Autorización multi-tenant, invitaciones, Redis, infraestructura distribuida o deploy.

## Decisions

### 1. Sesiones opacas persistidas en PostgreSQL

Cada autenticación generará 32 bytes aleatorios mediante el CSPRNG de Node.js y los codificará en base64url sin padding. El resultado válido tendrá exactamente 43 caracteres del alfabeto base64url (`A-Z`, `a-z`, `0-9`, `-`, `_`). El valor original se entregará sólo en la cookie; PostgreSQL almacenará exclusivamente `SHA-256(token)` como hexadecimal.

Todo token recibido se tratará como input no confiable. Antes de calcular SHA-256 o consultar PostgreSQL, la capa de sesión comprobará su longitud y alfabeto, rechazará padding y descartará cualquier valor inválido como sesión no autenticada. El token recibido no se incluirá en logs, errores ni métricas.

La creación capturará una sola vez el instante actual mediante un reloj inyectable y calculará `expiresAt = now + 7 días`. Ese mismo `expiresAt` se usará tanto en `Session.expiresAt` como en `Expires`/`Max-Age` de la cookie; no se invocará nuevamente al reloj entre ambas operaciones. La expiración no se actualizará por actividad y no existirá `lastUsedAt`. Una sesión expirada se tratará como no autenticada; podrá eliminarse oportunistamente durante su consulta, pero no se agregará un scheduler en este milestone.

Se permitirán múltiples filas `Session` por `User`. Login siempre crea una nueva sesión y logout elimina únicamente la fila identificada por la cookie actual. El token aleatorio tiene suficiente entropía para usar SHA-256 como índice seguro; las contraseñas, en cambio, requieren un algoritmo lento y memory-hard.

Alternativas descartadas:

- JWT único: no permite revocación inmediata sin agregar estado adicional.
- Access y refresh tokens: agregan rotación, reuse detection, dos expiraciones y más estados de error sin existir clientes que lo necesiten.
- Token en `localStorage` o `sessionStorage`: queda expuesto ante XSS.
- `express-session` con store genérico: agrega serialización y abstracciones que no aportan valor para los únicos campos requeridos y no garantiza por sí mismo almacenar sólo un hash del token.
- Redis: duplica infraestructura cuando PostgreSQL ya ofrece consistencia y el volumen esperado del MVP es bajo.

### 2. Modelo de datos mínimo y migración

Prisma incorporará sólo estos modelos:

| Modelo    | Campo          | Tipo y restricción                     |
| --------- | -------------- | -------------------------------------- |
| `User`    | `id`           | `String @id @default(uuid()) @db.Uuid` |
| `User`    | `email`        | `String @unique`                       |
| `User`    | `passwordHash` | `String`                               |
| `User`    | `createdAt`    | `DateTime @default(now())`             |
| `User`    | `updatedAt`    | `DateTime @updatedAt`                  |
| `Session` | `id`           | `String @id @default(uuid()) @db.Uuid` |
| `Session` | `tokenHash`    | `String @unique`                       |
| `Session` | `userId`       | `String @db.Uuid`                      |
| `Session` | `createdAt`    | `DateTime @default(now())`             |
| `Session` | `expiresAt`    | `DateTime`                             |

`Session.userId` tendrá una relación obligatoria con `User.id` y `onDelete: Cascade`. Se agregarán índices para `userId` y `expiresAt`; `email` y `tokenHash` ya tendrán índices únicos. No se crearán campos opcionales anticipados.

La primera migración de dominio creará ambas tablas, foreign key, constraints e índices. La unicidad de email en PostgreSQL será la defensa definitiva frente a registros concurrentes. La aplicación normalizará el email con `trim()` y minúsculas antes de persistirlo o buscarlo, y traducirá la violación única de Prisma a `EMAIL_ALREADY_REGISTERED`.

Alternativa descartada: `citext` permitiría unicidad case-insensitive en la base, pero exige una extensión y un tipo específico sin aportar valor mientras toda escritura y búsqueda utilicen el email canónico en minúsculas.

### 3. Hashing de contraseñas con Argon2id

Se utilizará una librería mantenida de Argon2 para Node.js con variante Argon2id. Los parámetros iniciales serán como mínimo 19 MiB de memoria, 2 iteraciones y paralelismo 1; antes de cerrar la implementación se medirá el tiempo en el entorno de CI para confirmar que una verificación legítima no habilite un DoS accidental.

Antes de incorporar la dependencia se verificará explícitamente su compatibilidad declarada y efectiva con Node.js 22, pnpm 10 y el runner Ubuntu de GitHub Actions. La revisión incluirá sus scripts `preinstall`, `install` y `postinstall`, el origen de binarios precompilados, el fallback de compilación nativa y el resultado de una instalación con lockfile congelado. No se aprobarán scripts de lifecycle ni dependencias transitivas de manera indiscriminada; cualquier excepción deberá quedar justificada en la revisión del cambio.

La validación aceptará entre 12 y 128 caracteres Unicode. No se aplicará `trim`, normalización Unicode ni reglas de composición. La librería administrará el salt y almacenará sus parámetros dentro del PHC string de `passwordHash`.

Para emails inexistentes, `AuthService` verificará la contraseña contra un dummy hash Argon2id preparado una vez al inicializar el provider. De esta forma el camino de rechazo realiza trabajo criptográfico comparable sin generar un hash nuevo por request. Email inexistente y contraseña incorrecta producirán exactamente `INVALID_CREDENTIALS`.

Alternativas descartadas:

- bcrypt: mantiene un límite histórico de 72 bytes y es menos adecuado que Argon2id para un sistema nuevo.
- SHA-256 o cifrado reversible: no son mecanismos aceptables para almacenar contraseñas.
- Pepper en este milestone: exige gestión y rotación de otro secret sin una infraestructura de secrets definida; puede evaluarse al preparar deploy.

### 4. Registro atómico y contratos HTTP

Los endpoints serán:

| Método y ruta         | Acceso                         | Respuesta exitosa                         |
| --------------------- | ------------------------------ | ----------------------------------------- |
| `POST /auth/register` | Público, con CSRF              | HTTP `201`, usuario público y cookie      |
| `POST /auth/login`    | Público, con CSRF y rate limit | HTTP `200`, usuario público y cookie      |
| `POST /auth/logout`   | Público, con CSRF              | HTTP `204` y cookie expirada              |
| `GET /auth/me`        | Privado                        | HTTP `200` con `id`, `email`, `createdAt` |

`register` calculará el password hash y el token antes de abrir una transacción Prisma. Dentro de la transacción creará `User` y `Session`; si cualquiera falla, ninguna fila quedará persistida. Después del commit establecerá la cookie. Esto evita mantener una transacción abierta durante Argon2id.

`login` buscará el email normalizado, verificará la contraseña real o dummy y, si es válida, creará una nueva `Session` sin alterar sesiones existentes.

`logout` será público para poder limpiar cookies inválidas o expiradas. Si existe token, calculará su hash y ejecutará una eliminación tolerante a cero filas; siempre responderá `204` y enviará la cookie expirada. La protección CSRF seguirá siendo obligatoria.

Ningún serializer devolverá un modelo Prisma directamente. Se definirá un tipo público explícito con `id`, `email` y `createdAt`.

### 5. Cookie host-only y topología same-origin

Next.js expondrá `/api/:path*` como rewrite hacia `API_INTERNAL_URL/:path*`. El navegador sólo utilizará rutas `/api`, por lo que la cookie emitida por NestJS se asociará al origen visible de Next.js y no será necesario compartirla mediante `Domain` ni habilitar CORS.

Configuración de producción:

```text
Name=__Host-flowboard-session
HttpOnly=true
Secure=true
SameSite=Lax
Path=/
Domain=<omitido>
Max-Age=604800
```

En `development` y `test`, donde se utiliza HTTP local, el nombre será `flowboard-session` y `Secure=false`; se mantendrán `HttpOnly`, `SameSite=Lax`, `Path=/`, ausencia de `Domain` y la misma expiración. La lógica de escritura y borrado compartirá una única función para garantizar atributos compatibles.

NestJS no habilitará CORS para el flujo normal. La propiedad de configuración se separará por aplicación:

- `apps/api` será propietario de `WEB_ORIGIN`, lo validará en su runtime y lo utilizará exclusivamente para verificar el `Origin` de mutaciones.
- `apps/web` será propietario de `API_INTERNAL_URL`, lo documentará en un nuevo `apps/web/.env.example` y lo validará desde configuración o helpers server-only antes de usarlo para el rewrite y las consultas server-side.
- NestJS no conocerá ni validará `API_INTERNAL_URL`.

Alternativas descartadas:

- Cookie con `Domain=.example.com`: amplía innecesariamente el alcance a subdominios y evita usar el prefijo `__Host-`.
- Requests directos del browser al host de la API: obligan a CORS con credentials y hacen que Next.js no reciba una cookie host-only emitida por otro host.
- Route Handlers que reimplementen cada endpoint: duplican contratos y lógica de proxy; el rewrite es suficiente.

### 6. Protección default-deny en NestJS

`AuthGuard` se registrará mediante `APP_GUARD`. Leerá la cookie, comprobará que el token tenga exactamente 43 caracteres base64url sin padding y sólo entonces calculará `tokenHash` y consultará una sesión no expirada junto con su usuario. Nunca registrará el token recibido. Ante éxito adjuntará al request un `AuthenticatedUser` explícito sin `passwordHash`; ante ausencia, formato inválido, expiración o revocación responderá `AUTHENTICATION_REQUIRED`.

Un decorator `@Public()` marcará exclusivamente `GET /health`, register, login y logout. Esta inversión evita que futuros controllers olviden agregar protección. Logout manejará su cookie de manera opcional dentro del endpoint y no dependerá de que el guard autentique la sesión.

Los detalles de Prisma permanecerán fuera del controller. Para evitar ceremonia, el módulo tendrá un `AuthService` que orquesta registro, login y sesiones, un repositorio cohesivo para persistencia y servicios pequeños para hashing y tokens. No se creará una clase por endpoint ni una entidad rica sin reglas adicionales.

### 7. CSRF y validación de mutaciones

Una protección global anterior a controllers verificará todos los métodos no seguros (`POST`, `PUT`, `PATCH`, `DELETE`):

1. `Content-Type` debe ser `application/json`; se permitirá el parámetro estándar de charset.
2. Debe existir `X-CSRF-Protection: 1`.
3. `Origin` debe coincidir exactamente con `WEB_ORIGIN` después de parsearse como URL.
4. Un fallo de origen o header responde HTTP `403`; un content type inválido responde HTTP `415` usando el contrato común.

El header fijo funciona porque un sitio atacante no puede agregar headers no simples sin superar un preflight, y la API no habilita CORS. `SameSite=Lax` y la validación de `Origin` agregan defensa en profundidad. No se usarán métodos `GET` para mutaciones.

Alternativa descartada: un synchronizer CSRF token agrega generación, persistencia y recuperación de otro token cuando la topología same-origin, CORS deshabilitado, header obligatorio y `Origin` exacto ya cubren el flujo del navegador moderno.

### 8. Rate limiting local y acotado

Se utilizará el mecanismo de throttling de NestJS con almacenamiento en memoria. La clave será `request.ip`, resuelta por Express sin consultar directamente `X-Forwarded-For`; por defecto no se habilitará `trust proxy`. Si un entorno futuro incorpora un proxy conocido, su confianza deberá configurarse de forma explícita y acotada.

Los contadores estarán separados por endpoint y por `request.ip`, de modo que agotar login no consuma el presupuesto de register ni viceversa:

- `POST /auth/register`: 5 intentos por minuto.
- `POST /auth/login`: 10 intentos por minuto.

Al exceder el límite se responderá HTTP `429` con `TOO_MANY_AUTH_ATTEMPTS`. El provider del almacenamiento expondrá un mecanismo exclusivo de test para reiniciar contadores entre casos de integration; el setup lo ejecutará antes de cada test que use throttling para impedir que el orden o los intentos de una prueba afecten a otra.

Este control reduce abuso básico, pero se reinicia al reiniciar el proceso y no coordina múltiples instancias. Esa limitación es deliberada porque Redis y deploy distribuido están fuera de alcance.

### 9. Validación y contrato de errores

Los schemas Zod se ubicarán en el límite HTTP. Registro y login validarán objetos estrictos para rechazar campos desconocidos, email inválido y longitudes fuera de rango. Logout aceptará un objeto JSON vacío para conservar la política global de content type.

Un filtro común traducirá errores de dominio, validación, Prisma y throttling al contrato:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensaje visible.",
    "details": null
  }
}
```

`VALIDATION_ERROR` podrá incluir en `details` una lista acotada de campos y mensajes, nunca valores recibidos. El resto utilizará `details: null`. Los códigos mínimos serán `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `AUTHENTICATION_REQUIRED`, `REQUEST_ORIGIN_NOT_ALLOWED`, `EMAIL_ALREADY_REGISTERED`, `TOO_MANY_AUTH_ATTEMPTS`, `UNSUPPORTED_MEDIA_TYPE` e `INTERNAL_ERROR`.

Un content type rechazado responderá HTTP `415` con `UNSUPPORTED_MEDIA_TYPE`. Toda falla no controlada responderá HTTP `500` con `INTERNAL_ERROR`. Ambos conservarán el objeto raíz `error`; `INTERNAL_ERROR` tendrá un mensaje genérico y no expondrá la excepción original.

No se registrarán passwords, cookies, tokens, token hashes ni password hashes. Errores inesperados se convertirán a un mensaje genérico sin stack trace en la respuesta.

### 10. Frontend mínimo y estado server-side

Se crearán `/register`, `/login` y `/app`. `/app` vivirá bajo un layout protegido que leerá la cookie del request y consultará `GET /auth/me` en `API_INTERNAL_URL`, reenviando sólo la cookie y usando `cache: 'no-store'`. Si la API responde `401`, el layout ejecutará un redirect server-side a `/login`; si responde correctamente, entregará el usuario público a la página mínima.

No se agregará TanStack Query: el único dato remoto requerido para renderizar `/app` ya se resuelve en el servidor y agregar otro cache duplicaría esa fuente. Los tokens no se copiarán a props ni estado React.

Los formularios de registro y login justifican React Hook Form y Zod porque comparten estados de envío, errores por campo y las mismas restricciones de email/password. Los schemas del frontend mejoran UX, pero el backend repetirá toda validación como autoridad. Cada mutación usará `/api`, `Content-Type: application/json`, `X-CSRF-Protection: 1` y credenciales same-origin. Tras register o login se navegará a `/app`; tras logout se navegará a `/login` y se refrescará el árbol server-side.

La página raíz existente permanecerá pública. No se construirá todavía un dashboard, workspace selector ni app shell definitiva.

### 11. Estrategia de testing con PostgreSQL real

Los unit tests no accederán a PostgreSQL:

- Argon2id genera hashes distintos y verifica la contraseña correcta.
- Contraseñas incorrectas fallan sin exponer valores.
- Los tokens contienen 256 bits aleatorios, producen 43 caracteres base64url sin padding y generan hashes SHA-256 deterministas.
- Tokens con longitud incorrecta, padding o caracteres ajenos a base64url se rechazan antes de invocar SHA-256 y nunca aparecen en logs.
- La expiración se calcula exactamente a 7 días mediante un reloj controlable y el mismo instante se aplica a `Session.expiresAt` y a la cookie.

Los integration tests usarán una base dedicada `flowboard_test`, nunca la base de desarrollo. Un setup global verificará `NODE_ENV=test`, rechazará un `DATABASE_URL` cuyo nombre no termine en `_test`, ejecutará `prisma migrate deploy` sobre una base vacía al comprobar migraciones y limpiará `Session` antes de `User` entre suites. Jest ejecutará las suites que comparten esa base en serie para evitar interferencias.

Los integration tests cubrirán registro atómico, normalización y unicidad, login válido e inválido, dummy verification observable mediante el mismo contrato, `/auth/me`, tokens malformados, expiración y alineación con la cookie, revocación, logout idempotente, múltiples sesiones, health público, default-deny, atributos de cookie, CSRF y rate limiting. Para throttling, cada test reiniciará el almacenamiento y verificará que register y login mantengan contadores independientes. La migración se probará creando una base temporal vacía, ejecutando `prisma migrate deploy` y verificando que no quedan migraciones pendientes.

Los E2E tests usarán otra base dedicada `flowboard_e2e_test` para no competir con integration. El setup ejecutará migraciones y limpieza antes del flujo. Playwright levantará NestJS y Next.js como dos `webServer`, pero el navegador sólo navegará a `http://localhost:3000` y accederá a la API mediante `/api`. El flujo cubrirá redirect anónimo, registro, `/app`, reload persistente, logout, protección posterior y nuevo login.

No se utilizará SQLite ni mocks de Prisma para pruebas de endpoints porque ocultarían diferencias de constraints, transacciones y cookies respecto de producción.

### 12. Cambios en GitHub Actions

El job actual no levanta PostgreSQL aunque ejecuta integration y E2E tests. Se agregará un service container PostgreSQL con health check y credenciales no sensibles de CI. Antes de las validaciones que requieren datos, el workflow:

1. Esperará a que PostgreSQL esté healthy.
2. Creará `flowboard_test` y `flowboard_e2e_test`.
3. Configurará URLs separadas para integration y E2E, `WEB_ORIGIN` sólo para `apps/api` y `API_INTERNAL_URL` sólo para `apps/web`.
4. Ejecutará `prisma migrate deploy` para cada base.
5. Ejecutará unit tests, integration tests y el E2E de autenticación.

El workflow conservará Node.js 22, pnpm con lockfile congelado, Prisma generate, lint, typecheck y build. No desplegará servicios ni persistirá datos entre runs.

## Risks / Trade-offs

- [Rate limiting en memoria pierde estado al reiniciar y no coordina réplicas] → Mantener una sola instancia durante el MVP y reevaluar un store distribuido al diseñar deploy.
- [Argon2id puede consumir demasiados recursos bajo abuso] → Aplicar límites por IP, longitud máxima y benchmark de parámetros en CI.
- [La librería Argon2 puede depender de binarios nativos o scripts de instalación] → Verificar compatibilidad con Node.js 22, pnpm 10 y GitHub Actions, auditar lifecycle scripts y comprobar instalación reproducible antes de aprobarla.
- [Una cookie robada habilita la sesión hasta 7 días] → Usar `HttpOnly`, `Secure`, `SameSite=Lax`, HTTPS en producción y revocación server-side; una expiración por inactividad queda explícitamente fuera de este milestone.
- [El error de email duplicado permite enumeración durante registro] → Aceptar el trade-off para ofrecer un error accionable y limitar intentos de registro.
- [La normalización en aplicación podría omitirse en una escritura futura] → Encapsular creación y búsqueda de usuarios en el repositorio y probar unicidad case-insensitive desde el comportamiento público.
- [El rewrite puede ocultar diferencias entre URLs internas y externas] → Validar `WEB_ORIGIN` al iniciar `apps/api`, validar `API_INTERNAL_URL` desde `apps/web` y cubrir el flujo real con Playwright.
- [La verificación server-side de `/app` agrega una llamada a NestJS por navegación] → Aceptar el costo bajo del MVP para evitar duplicar autoridad o exponer contenido privado; optimizar sólo con evidencia.
- [Tests que limpian una base compartida pueden interferir] → Usar bases dedicadas, validación defensiva del nombre y ejecución serial por suite.
- [Confiar en IP detrás de un proxy mal configurado debilita throttling] → Usar `request.ip`, mantener `trust proxy` deshabilitado por defecto y configurar únicamente proxies conocidos.

## Migration Plan

1. Agregar y revisar la migración que crea `User` y `Session`; al no existir datos de dominio, la migración es aditiva.
2. Preparar las bases aisladas de test y verificar `prisma migrate deploy` desde cero antes de conectar endpoints.
3. Incorporar autenticación backend, protección global y controles HTTP manteniendo `GET /health` público.
4. Configurar el rewrite y las rutas frontend después de que los contratos de API estén cubiertos por integration tests.
5. Actualizar CI para levantar PostgreSQL y ejecutar migraciones antes de habilitar los nuevos integration y E2E tests.

Rollback antes de liberar consiste en revertir el código y eliminar la migración únicamente si nunca fue aplicada fuera de un entorno descartable. Después de aplicar la migración en un entorno compartido, el rollback de aplicación puede dejar las tablas sin uso; no se debe editar ni borrar una migración aplicada. Una migración destructiva separada sólo se evaluará si realmente fuera necesario retirar los datos.

## Open Questions

No quedan decisiones funcionales o técnicas bloqueantes para iniciar la implementación. La topología de producción deberá respetar el acceso browser same-origin definido aquí; la elección de proveedor y dominio concreto pertenece al milestone de deploy.
