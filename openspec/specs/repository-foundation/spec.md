# Specification: repository-foundation

## Purpose

Definir la foundation técnica mínima para iniciar el desarrollo de FlowBoard.

## Requirements

### Requirement: Estructura base del monorepo

El repositorio MUST funcionar como un monorepo administrado con `pnpm workspaces` y contener las aplicaciones iniciales `apps/api` y `apps/web`.

#### Scenario:

Instalación de dependencias del monorepo.

DADO un entorno local con `pnpm` disponible
CUANDO se ejecuta `pnpm install` en la raíz del repositorio
ENTONCES las dependencias del monorepo se instalan sin requerir pasos manuales adicionales.

#### Scenario:

Workspaces de aplicaciones disponibles.

DADO el repositorio instalado
CUANDO se inspeccionan los workspaces configurados
ENTONCES existen workspaces para `apps/api` y `apps/web`.

### Requirement: Scripts globales de desarrollo y validación

El repositorio MUST exponer scripts globales para desarrollo, lint, typecheck, tests y build.

#### Scenario:

Ejecución del entorno de desarrollo.

DADO el repositorio instalado y las variables de entorno requeridas configuradas
CUANDO se ejecuta `pnpm dev`
ENTONCES se inician las aplicaciones necesarias para desarrollo local.

#### Scenario:

Validaciones globales.

DADO el repositorio instalado
CUANDO se ejecutan `pnpm lint`, `pnpm typecheck`, `pnpm test` y `pnpm build`
ENTONCES cada comando finaliza correctamente o reporta errores accionables del código/configuración correspondiente.

### Requirement: TypeScript estricto

El código TypeScript del backend y del frontend MUST compilar con strict mode habilitado.

#### Scenario:

Verificación de tipos.

DADO el repositorio instalado
CUANDO se ejecuta `pnpm typecheck`
ENTONCES el backend y el frontend son verificados con configuración estricta de TypeScript.

### Requirement: Lint y formatting consistentes

El repositorio MUST incluir reglas iniciales de lint y formatting aplicables al código del monorepo.

#### Scenario:

Lint global.

DADO el repositorio instalado
CUANDO se ejecuta `pnpm lint`
ENTONCES el comando valida el código del backend y del frontend con reglas consistentes.

#### Scenario:

Formatting disponible.

DADO el repositorio instalado
CUANDO se ejecuta el comando de formatting definido en el README
ENTONCES los archivos soportados se formatean de manera consistente.

### Requirement: API base con health check

La aplicación backend MUST exponer un endpoint público `GET /health` para verificar que la API está operativa.

#### Scenario:

Health check exitoso.

DADO que la API está ejecutándose
CUANDO se realiza una solicitud `GET /health`
ENTONCES la API responde con estado HTTP exitoso y un cuerpo JSON simple que indica que el servicio está saludable.

#### Scenario:

Health check sin autenticación.

DADO que la API está ejecutándose
CUANDO se realiza una solicitud `GET /health` sin credenciales
ENTONCES la solicitud no requiere autenticación porque el milestone todavía no incluye usuarios ni sesiones.

### Requirement: Página inicial mínima del frontend

La aplicación web MUST exponer una página inicial mínima que confirme que el frontend está operativo.

#### Scenario:

Carga de la página inicial.

DADO que la aplicación web está ejecutándose
CUANDO el usuario abre la ruta inicial
ENTONCES ve una pantalla mínima de FlowBoard sin depender de autenticación ni datos de dominio.

### Requirement: Infraestructura local de PostgreSQL

El repositorio MUST permitir levantar una instancia local de PostgreSQL para desarrollo mediante Docker Compose.

#### Scenario:

Base de datos local disponible.

DADO que Docker está disponible en el entorno local
CUANDO se ejecuta el comando documentado para levantar dependencias locales
ENTONCES PostgreSQL queda disponible para la aplicación backend con la configuración indicada en el README.

### Requirement: Configuración inicial de persistencia y migraciones

El backend MUST quedar preparado para usar una base de datos relacional y migraciones en milestones posteriores, sin definir todavía modelos de dominio.

#### Scenario:

Configuración de persistencia sin modelos de producto.

DADO el Milestone 0 implementado
CUANDO se revisa la configuración inicial de persistencia
ENTONCES no existen modelos de usuarios, workspaces, projects, issues, Kanban ni actividad.

### Requirement: Validación de variables de entorno

Las aplicaciones MUST validar las variables de entorno requeridas para ejecutarse localmente y para correr validaciones automatizadas.

#### Scenario:

Variables válidas.

DADO un archivo de entorno basado en el ejemplo documentado
CUANDO se inicia la aplicación correspondiente
ENTONCES la validación de entorno permite continuar.

#### Scenario:

Variables faltantes o inválidas.

DADO una variable de entorno requerida ausente o inválida
CUANDO se inicia la aplicación correspondiente
ENTONCES el proceso falla temprano con un error claro y accionable.

### Requirement: Testing inicial

El repositorio MUST incluir configuración inicial para unit tests, integration tests y end-to-end tests con Playwright.

#### Scenario:

Unit tests ejecutables.

DADO el repositorio instalado
CUANDO se ejecuta `pnpm test`
ENTONCES se ejecutan los unit tests configurados y finalizan correctamente.

#### Scenario:

Integration test del health check.

DADO el backend configurado
CUANDO se ejecutan los integration tests
ENTONCES existe una prueba que verifica el comportamiento observable de `GET /health`.

#### Scenario:

Playwright configurado.

DADO el frontend configurado
CUANDO se ejecuta el comando de end-to-end documentado
ENTONCES Playwright puede abrir la aplicación web y validar la página inicial mínima.

### Requirement: Integración continua

El repositorio MUST incluir una GitHub Action inicial que ejecute las validaciones principales del Milestone 0.

#### Scenario:

Validación en CI.

DADO un push o pull request hacia la rama principal del repositorio
CUANDO GitHub Actions ejecuta el workflow configurado
ENTONCES se instalan dependencias y se ejecutan lint, typecheck, tests y build.

### Requirement: Documentación local

El README MUST explicar cómo instalar, configurar, ejecutar, validar y construir el proyecto localmente.

#### Scenario:

Onboarding local.

DADO una persona que clona el repositorio por primera vez
CUANDO sigue las instrucciones del README
ENTONCES puede instalar dependencias, configurar variables de entorno, levantar PostgreSQL, ejecutar las aplicaciones y correr las validaciones principales.

### Requirement: Alcance limitado a foundation

El Milestone 0 MUST NOT introducir funcionalidades de producto fuera del alcance definido en `docs/roadmap.md`.

#### Scenario:

Ausencia de funcionalidades de dominio.

DADO el cambio implementado
CUANDO se revisan endpoints, pantallas, modelos y pruebas
ENTONCES no existen funcionalidades de autenticación, usuarios, workspaces, projects, issues, Kanban, comentarios, actividad, filtros ni deploy.
