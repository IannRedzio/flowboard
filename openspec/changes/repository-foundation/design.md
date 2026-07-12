# Diseño técnico: repository-foundation

## Contexto

Este cambio implementará la base técnica del Milestone 0 — Repository foundation. Su responsabilidad es preparar el repositorio para desarrollar features posteriores sin mezclar configuración base con comportamiento de producto.

El diseño prioriza una estructura mínima, verificable y extensible sin crear paquetes vacíos ni abstracciones anticipadas.

## Componentes afectados

- Raíz del repositorio: configuración del monorepo, scripts globales, TypeScript base, lint, formatting, Docker Compose, README y CI.
- `apps/api`: aplicación NestJS mínima, endpoint `GET /health`, validación de entorno, Prisma y tests del backend.
- `apps/web`: aplicación Next.js mínima, Tailwind CSS, página inicial y configuración inicial de Playwright.
- `.github/workflows`: workflow inicial de validación continua.

No se crearán `packages/config`, `packages/shared` ni `packages/types` en este cambio porque no tienen responsabilidades reales todavía.

## Estructura propuesta

```text
apps/
├── api/
│   ├── .env.example
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── health.controller.ts
│   │   ├── main.ts
│   │   └── env.ts
│   ├── test/
│   │   └── health.int-spec.ts
│   ├── package.json
│   └── tsconfig.json
├── web/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── tests/
│   │   └── home.spec.ts
│   ├── package.json
│   └── tsconfig.json
docker-compose.yml
.env.example
package.json
pnpm-workspace.yaml
pnpm-lock.yaml
tsconfig.base.json
.nvmrc
README.md
.github/
└── workflows/
    └── ci.yml
```

La estructura exacta puede variar por archivos generados por NestJS, Next.js, ESLint o Playwright, pero no debe incorporar carpetas o paquetes sin uso real.

## Reproducibilidad

El repositorio utilizará Node.js 22 como versión base para desarrollo local y CI. Se agregará `.nvmrc` con la versión principal esperada y el `package.json` raíz declarará `engines.node` para hacer explícito el runtime soportado.

El `package.json` raíz deberá declarar `private: true` porque el monorepo no está pensado para publicarse como paquete npm. También deberá fijar la versión exacta de pnpm mediante `packageManager` usando un valor concreto, sin rangos ni tags móviles, para que Corepack y CI utilicen el mismo gestor con la misma versión.

`pnpm-lock.yaml` debe incluirse en Git. El lockfile es parte de la reproducibilidad del proyecto y evita que instalaciones locales o de CI resuelvan versiones distintas sin revisión explícita.

GitHub Actions debe utilizar Node.js 22 y la misma versión principal de pnpm declarada por `packageManager`. Si se actualiza Node o pnpm, debe actualizarse de forma coherente en la configuración local y en CI.

## Monorepo y scripts

Se utilizará `pnpm workspaces` porque está definido en la estrategia técnica del repositorio y permite instalar, ejecutar y validar `api` y `web` desde la raíz.

Scripts globales mínimos:

```json
{
  "dev": "pnpm -r --parallel dev",
  "lint": "pnpm -r --if-present lint",
  "typecheck": "pnpm -r --if-present typecheck",
  "test": "pnpm -r --if-present test",
  "test:integration": "pnpm -r --if-present test:integration",
  "test:e2e": "pnpm -r --if-present test:e2e",
  "build": "pnpm -r --if-present build",
  "format": "prettier --write .",
  "format:check": "prettier --check ."
}
```

Los scripts recursivos deben tolerar workspaces que todavía no implementen un script opcional cuando corresponda. Esto permite que la foundation evolucione sin obligar a crear scripts vacíos en cada package.

`pnpm test` no debe ejecutar Playwright. Los tests end-to-end deben ejecutarse explícitamente mediante `pnpm test:e2e` para mantener rápida la validación unitaria y evitar dependencias de navegador en el flujo principal de tests.

## TypeScript

Se creará una configuración base `tsconfig.base.json` con `strict: true`. Cada aplicación extenderá esa configuración y ajustará únicamente lo necesario para su runtime.

Motivo: evita duplicación de reglas críticas y mantiene strict mode uniforme sin crear todavía un paquete compartido.

## Lint y formatting

Se configurará ESLint para backend y frontend usando las integraciones propias de NestJS/TypeScript y Next.js cuando correspondan.

Para formatting se usará Prettier como herramienta explícita y simple, con un script global de formato documentado en el README.

Motivo: ESLint debe enfocarse en problemas de código; Prettier resuelve formato sin discutir estilos manualmente.

## Backend: NestJS

`apps/api` será una aplicación NestJS mínima.

Endpoint inicial:

```http
GET /health
```

Respuesta exacta esperada con HTTP 200:

```json
{
  "status": "ok"
}
```

No se agregará autenticación ni autorización porque pertenecen al Milestone 1. El health check será público para permitir diagnóstico básico de disponibilidad.

La API se ejecutará en el puerto `3001` durante desarrollo local.

## Frontend: Next.js

`apps/web` será una aplicación Next.js mínima con App Router, TypeScript y Tailwind CSS.

La ruta inicial mostrará una pantalla simple de FlowBoard que confirme que la aplicación web carga correctamente. No debe incluir formularios de login, dashboards, datos mockeados de dominio ni navegación hacia features futuras.

La aplicación web se ejecutará en el puerto `3000` durante desarrollo local.

Tailwind CSS se configurará dentro de la foundation porque forma parte del stack previsto del frontend y permite que la pantalla inicial y las futuras pantallas compartan una base de estilos consistente desde el inicio.

No se inicializará `shadcn/ui` en este milestone. Aunque forma parte del stack previsto, todavía no existe una feature que necesite componentes de UI concretos. Incorporarlo ahora agregaría archivos y convenciones sin uso real.

## PostgreSQL y Docker Compose

Se agregará `docker-compose.yml` con un servicio PostgreSQL para desarrollo local en el puerto `5432`.

Variables esperadas:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`

El servicio debe usar un volumen persistente para conservar datos locales entre reinicios. También debe incluir un health check de PostgreSQL para que el estado del contenedor sea diagnosticable durante desarrollo.

Los valores de Docker Compose serán únicamente locales y no sensibles. No se deben commitear secretos reales.

El README debe documentar cómo levantar y detener las dependencias locales.

No se configurará una base de datos desplegada ni infraestructura de producción porque eso pertenece al Milestone 8.

## Prisma

Prisma se configurará en `apps/api` con:

- `schema.prisma`;
- datasource PostgreSQL usando `DATABASE_URL`;
- cliente Prisma generado para el backend;
- scripts locales para generar cliente y ejecutar comandos de migración cuando existan modelos.

El schema inicial no debe definir modelos de dominio. Usuarios, workspaces, projects, issues, comments y activity se incorporarán en milestones posteriores.

Motivo: Milestone 0 debe preparar persistencia, no adelantar modelado del producto.

## Validación de variables de entorno

Se usará Zod para validar variables de entorno durante runtime en las aplicaciones que dependan de configuración externa.

Para el backend se validará como mínimo:

- `NODE_ENV`;
- `PORT` o puerto equivalente de la API;
- `DATABASE_URL`.

La raíz del repositorio tendrá `.env.example` para las variables usadas por Docker Compose. `apps/api` tendrá `apps/api/.env.example` para `NODE_ENV`, `PORT` y `DATABASE_URL`.

No se creará `apps/web/.env.example` ni se exigirá `NEXT_PUBLIC_API_URL` mientras el frontend no consuma la API. La página inicial mínima no necesita configuración pública del frontend.

La validación de entorno no debe bloquear `lint`, `typecheck` ni `build` innecesariamente. Debe ejecutarse en los puntos de runtime donde las variables son realmente necesarias, por ejemplo al iniciar la API.

Motivo: fallar temprano con mensajes claros evita errores opacos durante desarrollo y CI.

## Testing

### Unit tests

Se utilizará Jest para los unit tests del backend. Se configurarán tests unitarios iniciales para validar que el runner funciona. No deben inventar reglas de negocio.

### Integration tests

Se utilizará Jest y Supertest para los integration tests del backend. Se agregará un integration test que levante la aplicación NestJS y verifique `GET /health`.

Este test valida comportamiento observable sin depender todavía de base de datos ni dominio.

### End-to-end tests

Se utilizará Playwright para los end-to-end tests del frontend y se configurará para validar que la página inicial de `apps/web` carga correctamente.

Playwright se ejecutará mediante `pnpm test:e2e`. No debe formar parte de `pnpm test`.

No se configurará Vitest en este milestone. Elegir Jest para backend evita tener dos runners de unit testing desde la foundation y reduce decisiones duplicadas antes de que existan reglas de dominio.

## GitHub Actions

Se agregará un workflow inicial que ejecute:

- instalación con pnpm;
- `pnpm lint`;
- `pnpm typecheck`;
- `pnpm test`;
- `pnpm build`;
- `pnpm format:check`;
- `pnpm test:e2e`.

El workflow usará Node.js 22 y la versión de pnpm fijada por `packageManager`. Para Playwright instalará únicamente Chromium, porque el test end-to-end inicial solo necesita validar la carga mínima de la aplicación web.

El workflow no hará deploy ni publicará artefactos. Tampoco levantará PostgreSQL porque los tests de este milestone no dependen de la base de datos. Agregar una base de datos en CI sin necesidad aumentaría tiempo y complejidad sin mejorar la cobertura del Milestone 0.

## README

El README debe documentar:

- requisitos locales;
- instalación;
- variables de entorno;
- comandos para PostgreSQL local;
- desarrollo local;
- puertos locales: frontend `3000`, backend `3001` y PostgreSQL `5432`;
- validaciones;
- build;
- estructura del repositorio;
- alcance actual del Milestone 0.

## Seguridad

No se agregarán secretos reales al repositorio. Los archivos de ejemplo deben usar valores locales y no sensibles.

El health check no debe exponer variables de entorno, datos de infraestructura, stack traces ni detalles internos.

## Migraciones

No se crearán migraciones con modelos de dominio en este cambio. La configuración debe quedar preparada para que los milestones posteriores agreguen modelos y migraciones cuando exista una specification funcional correspondiente.

## Observabilidad

El Milestone 0 solo necesita un health check básico. Logs estructurados, request IDs y métricas quedan fuera de alcance salvo configuración mínima generada por los frameworks.

## Alternativas descartadas

### Crear paquetes compartidos desde el inicio

Se descarta porque todavía no existen contratos o utilidades compartidas reales. Crear `packages/*` vacíos violaría las reglas del repositorio y agregaría ceremonia sin valor.

### Definir modelos de dominio en Prisma durante foundation

Se descarta porque usuarios, workspaces, projects, issues y Kanban pertenecen a milestones posteriores. Adelantar modelos mezclaría foundation con comportamiento de producto.

### Incluir autenticación básica junto con foundation

Se descarta porque autenticación corresponde al Milestone 1 y debe tener su propia specification, diseño y tareas.

### Configurar deploy en el primer milestone

Se descarta porque el roadmap reserva deploy y preparación final para el Milestone 8.

## Riesgos

- El comando `pnpm dev` puede dejar procesos abiertos porque levanta aplicaciones en modo desarrollo; debe documentarse cómo detenerlo.
- Playwright puede requerir instalación de navegadores en entornos nuevos; el README y CI deben contemplarlo si el script se ejecuta en automatización.
- La validación de variables de entorno debe ser estricta sin bloquear comandos que no necesitan base de datos, como lint o typecheck.
