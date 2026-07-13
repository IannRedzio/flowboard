## 1. Dependencias y configuración

- [ ] 1.1 Evaluar la librería Argon2 para Node.js y revisar explícitamente sus scripts `preinstall`, `install` y `postinstall`, binarios precompilados, fallback nativo y dependencias transitivas antes de aprobarla.
- [ ] 1.2 Verificar que la librería Argon2 seleccionada instala y funciona con Node.js 22, pnpm 10 y el runner Ubuntu de GitHub Actions sin aprobar scripts de lifecycle de forma indiscriminada.
- [ ] 1.3 Agregar en `apps/api`, después de esa verificación, únicamente las dependencias aprobadas para Argon2id, parsing de cookies y rate limiting de NestJS.
- [ ] 1.4 Agregar en `apps/web` React Hook Form, Zod y su resolver para los formularios de autenticación, sin incorporar TanStack Query.
- [ ] 1.5 Actualizar el lockfile con Node.js 22 y revisar que no se introduzcan dependencias ajenas a Authentication.
- [ ] 1.6 Extender el runtime y `apps/api/.env.example` únicamente con `WEB_ORIGIN`, incluyendo valores seguros para `development`, `test` y `production`.
- [ ] 1.7 Crear `apps/web/.env.example` con `API_INTERNAL_URL` y documentar que pertenece exclusivamente al runtime server-side de la web.
- [ ] 1.8 Validar `API_INTERNAL_URL` desde la configuración o helpers server-only de `apps/web` sin incorporarla al schema ni al runtime de NestJS.
- [ ] 1.9 Agregar tests de configuración para ownership, variables ausentes, URLs inválidas y diferencias de atributos de cookie por entorno.

## 2. Modelos Prisma y migración

- [ ] 2.1 Definir el modelo `User` con UUID, `email` único, `passwordHash`, `createdAt` y `updatedAt`, sin campos de perfil o autorización.
- [ ] 2.2 Definir el modelo `Session` con UUID, `tokenHash` único, `userId`, `createdAt` y `expiresAt`, sin `lastUsedAt`.
- [ ] 2.3 Configurar la relación obligatoria `Session.userId` hacia `User.id` con eliminación en cascade.
- [ ] 2.4 Agregar únicamente los índices requeridos para consultar sesiones por usuario y expiración.
- [ ] 2.5 Generar la migración inicial de Authentication y revisar manualmente tablas, constraints, foreign key e índices.
- [ ] 2.6 Regenerar Prisma Client y ejecutar `prisma:validate` sobre el schema actualizado.
- [ ] 2.7 Verificar `prisma migrate deploy` sobre una base PostgreSQL vacía y confirmar que no quedan migraciones pendientes.

## 3. Persistencia y transacciones

- [ ] 3.1 Incorporar un `PrismaService` con lifecycle explícito y registrarlo sin exponer Prisma desde controllers.
- [ ] 3.2 Definir un repositorio cohesivo para crear y buscar usuarios por email normalizado.
- [ ] 3.3 Implementar creación y consulta de sesiones mediante `tokenHash`, incluyendo la relación con el usuario.
- [ ] 3.4 Implementar revocación idempotente de una sesión mediante eliminación por `tokenHash`.
- [ ] 3.5 Implementar la consulta de sesiones vigentes usando `expiresAt` sin renovar su expiración.
- [ ] 3.6 Implementar la transacción que crea `User` y su primera `Session` de forma atómica.
- [ ] 3.7 Traducir la carrera por unicidad de email a `EMAIL_ALREADY_REGISTERED` sin filtrar errores de Prisma.

## 4. Hashing y tokens

- [ ] 4.1 Implementar hashing de contraseñas con Argon2id, al menos 19 MiB de memoria, 2 iteraciones y paralelismo 1.
- [ ] 4.2 Implementar verificación de contraseñas Argon2id sin recortar ni normalizar el valor recibido.
- [ ] 4.3 Preparar una única verificación dummy reutilizable para intentos de login con email inexistente.
- [ ] 4.4 Generar tokens de sesión con 32 bytes aleatorios y codificación base64url sin padding mediante el CSPRNG de Node.js.
- [ ] 4.5 Validar que cada token recibido tenga exactamente 43 caracteres del alfabeto base64url sin padding antes de procesarlo, sin registrar su valor.
- [ ] 4.6 Implementar `SHA-256` únicamente después de validar el token para persistir y consultar `tokenHash`.
- [ ] 4.7 Capturar una sola vez el reloj controlable y derivar del mismo instante `Session.expiresAt` y la expiración de la cookie a 7 días.
- [ ] 4.8 Agregar unit tests de hashing, salts independientes, verificación correcta e incorrecta y soporte Unicode.
- [ ] 4.9 Agregar unit tests de entropía, base64url sin padding y rechazo previo al hash de tokens con longitud, caracteres o padding inválidos.
- [ ] 4.10 Agregar un test con reloj controlado que verifique la alineación exacta entre `Session.expiresAt` y la expiración de la cookie.
- [ ] 4.11 Medir Argon2id en el entorno de validación y documentar cualquier ajuste que mantenga o supere los mínimos definidos.

## 5. Validación y errores HTTP

- [ ] 5.1 Definir schemas Zod estrictos para register y login con email válido y contraseña de 12 a 128 caracteres.
- [ ] 5.2 Normalizar el email con `trim()` y minúsculas sin transformar la contraseña.
- [ ] 5.3 Definir el body JSON vacío aceptado por logout y rechazar campos desconocidos.
- [ ] 5.4 Incorporar un mecanismo reusable para validar schemas Zod en el límite HTTP.
- [ ] 5.5 Definir el contrato `{ error: { code, message, details } }` y los errores tipados de Authentication.
- [ ] 5.6 Mapear `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `AUTHENTICATION_REQUIRED`, `REQUEST_ORIGIN_NOT_ALLOWED`, `EMAIL_ALREADY_REGISTERED` y `TOO_MANY_AUTH_ATTEMPTS` a estados y mensajes en español.
- [ ] 5.7 Mapear content types rechazados a HTTP `415` con `UNSUPPORTED_MEDIA_TYPE` dentro del objeto raíz `error`.
- [ ] 5.8 Incorporar un filtro global que convierta fallas inesperadas en HTTP `500` con `INTERNAL_ERROR` y oculte stack traces, errores de Prisma y detalles internos.
- [ ] 5.9 Verificar mediante tests que todos los errores conservan el objeto raíz `error` y que respuestas y logs nunca contienen passwords, cookies, tokens, `tokenHash` ni `passwordHash`.

## 6. Casos de uso de Authentication

- [ ] 6.1 Implementar registro con hash y token calculados antes de abrir la transacción.
- [ ] 6.2 Devolver en registro únicamente `id`, `email` y `createdAt` del usuario creado.
- [ ] 6.3 Implementar login con búsqueda por email normalizado y creación de una nueva sesión independiente.
- [ ] 6.4 Ejecutar la verificación dummy cuando el email no exista y devolver el mismo error que para una contraseña incorrecta.
- [ ] 6.5 Implementar consulta del usuario mediante una sesión válida y no expirada.
- [ ] 6.6 Implementar logout que revoque sólo la sesión actual cuando exista.
- [ ] 6.7 Mantener logout idempotente cuando la cookie esté ausente, sea inválida, esté expirada o ya haya sido revocada.
- [ ] 6.8 Verificar que login y registro no revocan otras sesiones activas del mismo usuario.

## 7. Cookies, endpoints y protección global

- [ ] 7.1 Centralizar la escritura y limpieza de la cookie para reutilizar exactamente nombre, `Path`, `SameSite` y alcance.
- [ ] 7.2 Configurar `__Host-flowboard-session`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, sin `Domain` y 7 días en producción.
- [ ] 7.3 Configurar `flowboard-session`, `HttpOnly`, `Secure=false`, `SameSite=Lax`, `Path=/`, sin `Domain` y 7 días en development y test.
- [ ] 7.4 Exponer `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` y `GET /auth/me` con los estados HTTP definidos.
- [ ] 7.5 Definir `AuthenticatedUser` y adjuntarlo al request sin `passwordHash` ni información interna de sesión.
- [ ] 7.6 Implementar `AuthGuard` y registrarlo globalmente mediante `APP_GUARD`.
- [ ] 7.7 Implementar `@Public()` y aplicarlo exclusivamente a health, register, login y logout.
- [ ] 7.8 Verificar que una sesión ausente, con token malformado, expirada o revocada produce `AUTHENTICATION_REQUIRED` en endpoints privados sin registrar ni hashear tokens malformados.

## 8. CSRF y rate limiting

- [ ] 8.1 Implementar una protección global para `POST`, `PUT`, `PATCH` y `DELETE` que exija JSON.
- [ ] 8.2 Exigir `X-CSRF-Protection: 1` en todas las mutaciones y rechazar su ausencia antes de ejecutar controllers.
- [ ] 8.3 Validar `Origin` mediante comparación exacta con `WEB_ORIGIN` y rechazar orígenes ausentes o inválidos con `REQUEST_ORIGIN_NOT_ALLOWED`.
- [ ] 8.4 Mantener CORS deshabilitado y comprobar que ninguna configuración permita `Access-Control-Allow-Origin: *`.
- [ ] 8.5 Usar `request.ip` como clave del rate limiting y mantener `trust proxy` deshabilitado por defecto para no confiar en `X-Forwarded-For`.
- [ ] 8.6 Mantener contadores independientes por endpoint y `request.ip` para que register y login no consuman el límite del otro.
- [ ] 8.7 Configurar un límite local de 5 registros por minuto por `request.ip`.
- [ ] 8.8 Configurar un límite local de 10 logins por minuto por `request.ip`.
- [ ] 8.9 Traducir el rechazo del throttler a HTTP `429` con `TOO_MANY_AUTH_ATTEMPTS`.
- [ ] 8.10 Exponer un mecanismo exclusivo de test para reiniciar el almacenamiento del throttler entre integration tests.

## 9. Integration tests del backend

- [ ] 9.1 Preparar `flowboard_test` como base PostgreSQL dedicada y rechazar defensivamente URLs que no terminen en `_test`.
- [ ] 9.2 Configurar setup y teardown para ejecutar migraciones y limpiar `Session` antes de `User` entre suites.
- [ ] 9.3 Ejecutar en serie los integration tests que comparten la base PostgreSQL.
- [ ] 9.4 Probar registro exitoso, respuesta pública, atributos de cookie y atomicidad ante fallos.
- [ ] 9.5 Probar normalización a minúsculas, unicidad case-insensitive y carrera de registros duplicados.
- [ ] 9.6 Probar validaciones de email, longitudes, Unicode, passphrases y ausencia de reglas artificiales.
- [ ] 9.7 Probar login válido, email inexistente, contraseña incorrecta y contrato idéntico de credenciales inválidas.
- [ ] 9.8 Probar múltiples sesiones simultáneas sin revocación implícita.
- [ ] 9.9 Probar `/auth/me` con sesiones válida, ausente, expirada y revocada.
- [ ] 9.10 Probar tokens con longitud incorrecta, caracteres inválidos o padding y verificar que se rechazan antes de SHA-256, sin consultas ni logs del valor recibido.
- [ ] 9.11 Probar con reloj controlado que `Session.expiresAt` y la cookie vencen en el mismo instante exacto.
- [ ] 9.12 Probar logout válido, repetido, sin cookie y con cookie inválida, incluyendo limpieza de cookie y preservación de otras sesiones.
- [ ] 9.13 Probar que `GET /health` sigue público y que un endpoint sin `@Public()` queda protegido por default-deny.
- [ ] 9.14 Probar JSON obligatorio, header CSRF, validación de `Origin`, HTTP `415` con `UNSUPPORTED_MEDIA_TYPE` y ausencia de efectos laterales en rechazos.
- [ ] 9.15 Forzar una falla inesperada y verificar HTTP `500` con `INTERNAL_ERROR`, objeto raíz `error` y ausencia de detalles internos.
- [ ] 9.16 Reiniciar el almacenamiento del throttler entre tests y probar límites independientes de register y login sin interferencia por orden o estado previo.

## 10. Topología y protección frontend

- [ ] 10.1 Configurar en Next.js el rewrite `/api/:path*` hacia `API_INTERNAL_URL/:path*`.
- [ ] 10.2 Crear un cliente server-only para `GET /auth/me` que reenvíe sólo la cookie y use `cache: 'no-store'`.
- [ ] 10.3 Crear `/app` como página privada mínima sin dashboard, workspaces ni app shell anticipada.
- [ ] 10.4 Proteger `/app` mediante un layout server-side que redirija a `/login` cuando la sesión no sea válida.
- [ ] 10.5 Renderizar en `/app` únicamente información pública del usuario y una acción de logout.
- [ ] 10.6 Mantener la página raíz existente como ruta pública.
- [ ] 10.7 Verificar que ningún helper, prop o estado React exponga o duplique el token de sesión.

## 11. Formularios y flujo frontend

- [ ] 11.1 Crear el schema Zod y formulario accesible de `/register` con email, contraseña y estados de envío y error.
- [ ] 11.2 Crear el schema Zod y formulario accesible de `/login` con email, contraseña y error genérico de credenciales.
- [ ] 11.3 Enviar register y login a `/api` con JSON, `X-CSRF-Protection: 1` y credenciales same-origin.
- [ ] 11.4 Redirigir a `/app` y refrescar el árbol server-side después de register o login exitosos.
- [ ] 11.5 Implementar logout desde `/app` con JSON, header CSRF y redirección posterior a `/login`.
- [ ] 11.6 Mostrar mensajes de validación y autenticación en español sin revelar información técnica.
- [ ] 11.7 Manejar explícitamente estados pending, success y error sin agregar un store global ni TanStack Query.
- [ ] 11.8 Verificar navegación por teclado, labels, foco del primer error y anuncios accesibles de errores.

## 12. E2E, CI y documentación

- [ ] 12.1 Preparar `flowboard_e2e_test` como base PostgreSQL separada de integration y migrarla antes de Playwright.
- [ ] 12.2 Configurar Playwright para levantar API y web, manteniendo al navegador en el origen de Next.js.
- [ ] 12.3 Implementar el E2E que abre `/app` sin sesión y verifica la redirección a `/login`.
- [ ] 12.4 Extender el E2E para registrar un usuario, acceder a `/app`, recargar y conservar la sesión.
- [ ] 12.5 Extender el E2E para cerrar sesión, comprobar nuevamente la protección e iniciar sesión con la cuenta existente.
- [ ] 12.6 Agregar PostgreSQL con health check al job existente de GitHub Actions.
- [ ] 12.7 Crear en CI las bases `flowboard_test` y `flowboard_e2e_test` y ejecutar `prisma migrate deploy` en ambas.
- [ ] 12.8 Configurar en CI `WEB_ORIGIN` para `apps/api`, `API_INTERNAL_URL` para `apps/web` y URLs de base separadas sin secrets reales ni ownership cruzado.
- [ ] 12.9 Mantener en CI Prisma generate, schema validation, format, lint, typecheck, unit, integration, build y E2E en orden reproducible.
- [ ] 12.10 Actualizar README y documentación local con variables, migraciones, bases de test y comandos de Authentication.

## 13. Validación final

- [ ] 13.1 Ejecutar `pnpm format:check` y corregir únicamente problemas introducidos por Authentication.
- [ ] 13.2 Ejecutar `pnpm lint` y resolver todos los errores relacionados con el cambio.
- [ ] 13.3 Ejecutar `pnpm typecheck` con TypeScript strict mode y resolver todos los errores relacionados.
- [ ] 13.4 Ejecutar `pnpm test` y confirmar los unit tests de hashing y tokens.
- [ ] 13.5 Ejecutar `pnpm test:integration` contra PostgreSQL aislado y confirmar todos los contratos backend.
- [ ] 13.6 Ejecutar la prueba de migración desde una base PostgreSQL vacía.
- [ ] 13.7 Ejecutar `pnpm test:e2e` contra la base E2E aislada y confirmar el flujo completo solicitado.
- [ ] 13.8 Ejecutar `pnpm build` para API y web con las variables de entorno requeridas.
- [ ] 13.9 Revisar el diff para confirmar que no existen JWT, `lastUsedAt`, datos de perfil, modelos de workspace, Redis, deploy ni cambios ajenos al milestone.
- [ ] 13.10 Revisar que no existan passwords, cookies, tokens, hashes, secrets, logs temporales ni artefactos de depuración versionados.
