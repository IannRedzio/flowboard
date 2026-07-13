# FlowBoard

FlowBoard es una aplicación web de gestión de proyectos pensada para equipos pequeños y desarrolladores independientes. Su visión de producto está documentada en [`docs/product-brief.md`](docs/product-brief.md).

## Estado actual

El repositorio se encuentra en el Milestone 0: repository foundation. Incluye el monorepo, una API NestJS con health check, una aplicación Next.js mínima, PostgreSQL local mediante Docker Compose, Prisma, validaciones y configuración inicial de tests y CI.

Todavía no existen autenticación, modelos de dominio, workspaces, projects, issues, board Kanban, integración frontend/backend ni deploy. El alcance previsto del MVP se encuentra en [`docs/mvp-scope.md`](docs/mvp-scope.md).

## Requisitos

- Node.js 22.
- pnpm 10.34.5.
- Docker y Docker Compose.

## Instalación

Desde la raíz del repositorio, seleccioná la versión de Node.js y luego instalá las dependencias:

```bash
nvm use
pnpm install
```

Para instalar Chromium localmente para los tests E2E de Playwright, ejecutá:

```bash
pnpm --filter web exec playwright install chromium
```

## Variables de entorno locales

Creá los dos archivos locales a partir de sus ejemplos:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
```

- `.env` en la raíz configura Docker Compose y PostgreSQL local, incluidos sus credenciales de desarrollo y el puerto expuesto mediante `POSTGRES_PORT`.
- `apps/api/.env` configura el runtime de NestJS y Prisma: `NODE_ENV`, `PORT` y `DATABASE_URL`.

Ambos archivos locales están ignorados por Git. No reemplaces los valores de ejemplo por secretos reales en archivos versionados.

### Puerto de PostgreSQL ocupado

Si `5432` ya está ocupado, cambiá `POSTGRES_PORT` en `.env`, por ejemplo a `15432`. Después actualizá el puerto de `DATABASE_URL` en `apps/api/.env` al mismo valor. Las credenciales y el nombre de la base deben coincidir con los valores configurados para PostgreSQL.

```dotenv
# .env
POSTGRES_PORT=15432
```

```dotenv
# apps/api/.env
DATABASE_URL=postgresql://<usuario>:<contraseña>@localhost:15432/<base-de-datos>
```

## PostgreSQL local

Iniciá PostgreSQL en segundo plano:

```bash
docker compose up -d
```

Comprobá que el contenedor alcance el estado `healthy`:

```bash
docker compose ps
docker inspect --format='{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}' flowboard-postgres
```

La salida esperada del segundo comando es `running healthy`.

Para detener PostgreSQL y conservar el volumen persistente:

```bash
docker compose down
```

Para eliminar también el volumen y reinicializar los datos locales por completo:

```bash
docker compose down -v
```

Consultá [`docs/local-development.md`](docs/local-development.md) para la guía operativa detallada de desarrollo local.

## Puertos locales

| Servicio   | Puerto predeterminado |
| ---------- | --------------------- |
| Web        | `3000`                |
| API        | `3001`                |
| PostgreSQL | `5432`                |

## Desarrollo

Con las variables locales preparadas y PostgreSQL iniciado, levantá las aplicaciones con:

```bash
pnpm dev
```

La web queda disponible en `http://localhost:3000` y la API en `http://localhost:3001`.

## Validaciones

Ejecutá estos comandos desde la raíz del repositorio:

| Comando                 | Propósito                                              |
| ----------------------- | ------------------------------------------------------ |
| `pnpm format`           | Aplica el formato definido por Prettier.               |
| `pnpm format:check`     | Verifica el formato sin modificar archivos.            |
| `pnpm lint`             | Ejecuta ESLint en los workspaces.                      |
| `pnpm typecheck`        | Ejecuta TypeScript en modo estricto.                   |
| `pnpm test`             | Ejecuta los unit tests de la API.                      |
| `pnpm test:integration` | Ejecuta los integration tests de la API.               |
| `pnpm test:e2e`         | Ejecuta el E2E del frontend con Playwright y Chromium. |
| `pnpm build`            | Genera los builds de producción de API y web.          |

## Health check

La API expone un endpoint público para comprobar su disponibilidad:

```http
GET /health
```

Responde HTTP `200` con el cuerpo exacto:

```json
{ "status": "ok" }
```

## Estructura actual

```text
apps/
  api/                 API NestJS, Prisma y tests del backend
  web/                 Aplicación Next.js y E2E con Playwright
docs/
  product-brief.md     Visión de producto
  mvp-scope.md         Alcance previsto del MVP
  local-development.md Guía operativa local
openspec/
  changes/             Cambios y tareas guiadas por OpenSpec
docker-compose.yml     PostgreSQL local
```
