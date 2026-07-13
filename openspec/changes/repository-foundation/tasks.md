# Tareas: repository-foundation

## 1. Reproducibilidad y configuración del monorepo

- [x] Crear `.nvmrc` declarando Node.js 22.
- [x] Crear el `package.json` raíz con `private: true`.
- [x] Declarar Node.js 22 mediante `engines.node`.
- [x] Declarar la versión exacta de pnpm mediante `packageManager`.
- [x] Crear `pnpm-workspace.yaml` incluyendo `apps/*`.
- [x] Generar e incluir `pnpm-lock.yaml` en Git.
- [x] Crear `tsconfig.base.json` con TypeScript strict mode.
- [x] Configurar `.gitignore` para dependencias, builds, cobertura, archivos de entorno locales y artefactos generados.
- [x] Crear los scripts globales `dev`, `lint`, `typecheck`, `test`, `test:integration`, `test:e2e`, `build`, `format` y `format:check`.

## 2. Backend base en `apps/api`

- [x] Crear la aplicación NestJS mínima en `apps/api`.
- [x] Configurar TypeScript estricto extendiendo `tsconfig.base.json`.
- [x] Configurar la API para ejecutarse en el puerto `3001`.
- [x] Mantener los controllers sin lógica de negocio innecesaria.
- [x] Implementar `GET /health`.
- [x] Hacer que `GET /health` responda HTTP `200`.
- [x] Hacer que `GET /health` responda exactamente:

```json
{
  "status": "ok"
}
```

- [x] Configurar los scripts locales `dev`, `lint`, `typecheck`, `test`, `test:integration` y `build`.

## 3. Frontend base en `apps/web`

- [x] Crear la aplicación Next.js mínima en `apps/web` usando App Router y TypeScript.
- [x] Configurar TypeScript estricto extendiendo `tsconfig.base.json`.
- [x] Configurar Tailwind CSS.
- [x] Configurar la aplicación para ejecutarse en el puerto `3000`.
- [x] Crear una página inicial mínima de FlowBoard.
- [x] Evitar formularios, dashboards, navegación o datos mockeados de features futuras.
- [x] No inicializar shadcn/ui en este milestone.
- [x] Configurar los scripts locales `dev`, `lint`, `typecheck`, `test:e2e` y `build`.

## 4. Lint y formatting

- [x] Configurar ESLint para la API.
- [x] Configurar ESLint para la aplicación web.
- [x] Configurar Prettier desde la raíz del repositorio.
- [x] Agregar reglas para excluir builds, cobertura, dependencias y archivos generados.
- [x] Configurar el script global `format`.
- [x] Configurar el script global `format:check`.
- [x] Verificar que lint y formatting no dependan de PostgreSQL ni de servicios externos.

## 5. PostgreSQL local y Docker Compose

- [x] Crear `.env.example` en la raíz para las variables utilizadas por Docker Compose.
- [x] Agregar `docker-compose.yml` con PostgreSQL para desarrollo local.
- [x] Exponer PostgreSQL en el puerto `5432`.
- [x] Configurar un volumen persistente para los datos locales.
- [x] Configurar un health check para PostgreSQL.
- [x] Utilizar únicamente valores locales y no sensibles en los ejemplos.
- [x] Verificar la configuración mediante `docker compose config`.
- [x] Documentar cómo iniciar, comprobar y detener PostgreSQL.

## 6. Prisma

- [x] Instalar y configurar Prisma dentro de `apps/api`.
- [x] Crear `apps/api/prisma/schema.prisma`.
- [x] Configurar PostgreSQL como datasource mediante `DATABASE_URL`.
- [x] Configurar la generación de Prisma Client.
- [x] Mantener el schema inicial sin modelos de dominio.
- [x] Agregar scripts para generar Prisma Client.
- [x] Agregar scripts para ejecutar migraciones cuando existan modelos en milestones posteriores.
- [x] Verificar que Prisma Client pueda generarse correctamente.

## 7. Variables de entorno

- [x] Crear `apps/api/.env.example`.
- [x] Documentar `NODE_ENV`, `PORT` y `DATABASE_URL`.
- [x] Configurar validación de variables de entorno mediante Zod.
- [x] Ejecutar la validación durante el runtime de la API.
- [x] Mostrar errores claros cuando una variable requerida sea inválida o inexistente.
- [x] Evitar que la validación de runtime bloquee lint, typecheck o tareas que no inicien la aplicación.
- [x] No crear `apps/web/.env.example` mientras el frontend no consuma variables públicas.
- [x] No agregar `NEXT_PUBLIC_API_URL` en este milestone.

## 8. Tests del backend

- [x] Configurar Jest como runner de unit tests para la API.
- [x] Agregar un unit test mínimo que valide la configuración del runner sin inventar reglas de negocio.
- [x] Configurar Jest y Supertest para integration tests.
- [x] Agregar un integration test para `GET /health`.
- [x] Verificar que el integration test compruebe HTTP `200`.
- [x] Verificar que el integration test compruebe exactamente `{ "status": "ok" }`.
- [x] Mantener los integration tests independientes de PostgreSQL en este milestone.
- [x] Separar la ejecución de unit tests e integration tests mediante scripts específicos.

## 9. End-to-end tests del frontend

- [x] Configurar Playwright en `apps/web`.
- [x] Configurar únicamente Chromium para este milestone.
- [x] Agregar un test end-to-end que verifique la carga de la página inicial.
- [x] Hacer que Playwright inicie o reutilice el servidor web de prueba.
- [x] Exponer la ejecución mediante `pnpm test:e2e`.
- [x] Evitar que `pnpm test` ejecute Playwright.

## 10. GitHub Actions

- [ ] Crear un workflow de CI para `push` y `pull_request`.
- [ ] Configurar Node.js 22.
- [ ] Configurar la versión de pnpm declarada por el repositorio.
- [ ] Instalar dependencias mediante el lockfile.
- [ ] Ejecutar `pnpm format:check`.
- [ ] Ejecutar `pnpm lint`.
- [ ] Ejecutar `pnpm typecheck`.
- [ ] Ejecutar `pnpm test`.
- [ ] Ejecutar `pnpm test:integration`.
- [ ] Ejecutar `pnpm build`.
- [ ] Instalar únicamente Chromium para Playwright.
- [ ] Ejecutar `pnpm test:e2e`.
- [ ] No levantar PostgreSQL porque los tests del Milestone 0 no dependen de la base de datos.
- [ ] No agregar deploy ni publicación de artefactos.

## 11. README

- [ ] Documentar Node.js 22 y la versión requerida de pnpm.
- [ ] Documentar la instalación mediante `pnpm install`.
- [ ] Documentar los archivos de variables de entorno de ejemplo.
- [ ] Documentar cómo levantar y detener PostgreSQL.
- [ ] Documentar los puertos `3000`, `3001` y `5432`.
- [ ] Documentar cómo ejecutar `pnpm dev`.
- [ ] Documentar `pnpm format` y `pnpm format:check`.
- [ ] Documentar `pnpm lint` y `pnpm typecheck`.
- [ ] Documentar `pnpm test` y `pnpm test:integration`.
- [ ] Documentar `pnpm test:e2e`.
- [ ] Documentar `pnpm build`.
- [ ] Documentar el endpoint `GET /health` y su respuesta.
- [ ] Documentar la estructura actual del monorepo.
- [ ] Aclarar que autenticación, dominio, Kanban y deploy quedan fuera del Milestone 0.

## 12. Validación final

- [ ] Ejecutar `pnpm install`.
- [ ] Verificar que `pnpm-lock.yaml` no tenga cambios inesperados después de una segunda instalación.
- [ ] Ejecutar `pnpm format:check`.
- [ ] Ejecutar `pnpm lint`.
- [ ] Ejecutar `pnpm typecheck`.
- [ ] Ejecutar `pnpm test`.
- [ ] Ejecutar `pnpm test:integration`.
- [ ] Ejecutar `pnpm build`.
- [ ] Ejecutar `pnpm test:e2e`.
- [ ] Ejecutar `docker compose config`.
- [ ] Levantar PostgreSQL y comprobar que alcanza el estado `healthy`.
- [ ] Iniciar `pnpm dev`.
- [ ] Verificar que la web responda en `http://localhost:3000`.
- [ ] Verificar que la API responda en `http://localhost:3001/health`.
- [ ] Verificar que el health check devuelva HTTP `200` y `{ "status": "ok" }`.
- [ ] Ejecutar `openspec validate repository-foundation --strict`.
- [ ] Revisar el diff completo.
- [ ] Confirmar que no se agregó autenticación, dominio, Kanban, deploy ni otras funcionalidades de milestones posteriores.
