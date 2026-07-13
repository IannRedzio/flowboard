## Why

FlowBoard necesita incorporar la primera capacidad de producto sobre la foundation existente: identificar de forma segura a un usuario y conservar su sesión antes de introducir workspaces o cualquier recurso privado. El Milestone 1 establece esta base con un alcance limitado a registro, inicio y cierre de sesión, consulta del usuario autenticado y protección de rutas.

## What Changes

- Incorporar registro mediante email y contraseña con validación de inputs y hashing seguro.
- Crear automáticamente una sesión persistente al registrarse y permitir iniciar múltiples sesiones por usuario.
- Permitir iniciar sesión, consultar el usuario autenticado y cerrar únicamente la sesión actual.
- Proteger los endpoints del backend por defecto y mantener explícitamente públicos sólo el health check y las operaciones de autenticación que no requieren una sesión válida.
- Exponer páginas mínimas de registro, login y una ruta privada que conserve la sesión al recargar.
- Aplicar protección CSRF y rate limiting básico a los endpoints sensibles.
- Establecer un contrato consistente de errores de autenticación.
- Incorporar unit tests, integration tests con PostgreSQL y un flujo E2E de autenticación.
- Mantener fuera del cambio OAuth, recuperación o cambio de contraseña, verificación de email, MFA, perfiles, administración global de sesiones, autorización por workspace, Redis y deploy.

## Capabilities

### New Capabilities

- `authentication`: Registro con email y contraseña, sesiones persistentes, login, logout, consulta del usuario autenticado, protección default-deny de endpoints, rutas privadas del frontend y controles básicos de seguridad.

### Modified Capabilities

Ninguna.

## Impact

- Backend NestJS: nuevos endpoints bajo `/auth`, protección global, validación, manejo de errores, hashing, sesiones y rate limiting.
- Persistencia: nuevos modelos `User` y `Session` en Prisma y su migración PostgreSQL.
- Frontend Next.js: rewrite same-origin hacia `/api`, páginas `/register`, `/login` y `/app`, formularios y protección server-side.
- Configuración: `WEB_ORIGIN` y atributos de cookie en `apps/api`; `API_INTERNAL_URL` y un nuevo `apps/web/.env.example` en `apps/web` para el rewrite y las consultas server-side.
- Testing y CI: PostgreSQL aislado para integration y E2E tests, ejecución de migraciones y ampliación del workflow de GitHub Actions.
- Dependencias: librerías acotadas para Argon2id, parsing de cookies, rate limiting y formularios validados cuando resulten necesarias.
- Dependencia de roadmap: requiere `repository-foundation` completo y habilita el desarrollo posterior de workspaces y autorización multi-tenant.
