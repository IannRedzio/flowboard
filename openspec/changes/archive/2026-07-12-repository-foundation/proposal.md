# Cambio: repository-foundation

## Problema

El repositorio todavía no cuenta con la base técnica mínima para desarrollar el MVP de FlowBoard de manera consistente. Antes de implementar autenticación, workspaces, projects, issues o el board Kanban, se necesita una estructura verificable que permita ejecutar frontend, backend, base de datos local, validaciones, tests y build desde comandos globales.

Sin esta foundation, los milestones posteriores tendrían que resolver configuración del repositorio mientras implementan comportamiento de producto, mezclando responsabilidades y aumentando el riesgo de inconsistencias.

## Objetivo

Preparar el Milestone 0 — Repository foundation definido en `docs/roadmap.md`.

El cambio debe dejar el repositorio listo para comenzar el Milestone 1 con:

- monorepo con `pnpm workspaces`;
- aplicación backend en `apps/api` con NestJS;
- aplicación frontend en `apps/web` con Next.js;
- TypeScript en strict mode;
- lint y formatting;
- PostgreSQL local mediante Docker Compose;
- Prisma configurado;
- validación inicial de variables de entorno;
- configuración inicial de unit tests, integration tests y Playwright;
- scripts globales para `dev`, `lint`, `typecheck`, `test` y `build`;
- endpoint `GET /health`;
- página inicial mínima;
- GitHub Actions;
- README con instrucciones locales.

## Alcance

Este cambio incluye únicamente foundation técnica y comportamiento mínimo verificable.

Se crearán las aplicaciones base `api` y `web`, la configuración compartida estrictamente necesaria, los scripts del monorepo, la infraestructura local de PostgreSQL, la configuración inicial de Prisma, la validación de variables de entorno y las pruebas mínimas que demuestren que el repositorio puede instalarse, ejecutarse, validarse y construirse.

## Fuera del alcance

Este cambio no incluye:

- autenticación;
- usuarios;
- workspaces;
- members;
- projects;
- issues;
- comments;
- activity log;
- Kanban;
- filtros o búsqueda;
- autorización;
- permisos;
- modelos de dominio;
- endpoints de producto distintos de `GET /health`;
- deploy;
- configuración de producción real;
- seed de datos;
- integraciones externas.

## Dependencias

No depende de milestones anteriores porque es el primer milestone del roadmap.

Los milestones posteriores dependen de este cambio porque necesitan una estructura estable de monorepo, aplicaciones, base de datos, validaciones, testing y CI.

## Resultado esperado

Después de implementar este cambio, los siguientes comandos de validación deben existir y finalizar correctamente:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
