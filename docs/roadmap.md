# FlowBoard — Roadmap del MVP

## Objetivo

Dividir el alcance del MVP en milestones pequeños, ordenados y verificables.

Cada milestone debe producir una parte funcional del producto y dejar el repositorio en un estado válido.

No se debe comenzar un milestone posterior si depende de funcionalidades incompletas de uno anterior.

---

## Milestone 0 — Repository foundation

### Objetivo

Preparar la estructura técnica mínima para comenzar a desarrollar features de manera consistente.

### Incluye

- Configurar el monorepo con pnpm workspaces.
- Crear `apps/api`.
- Crear `apps/web`.
- Configurar TypeScript strict mode.
- Configurar lint y formatting.
- Configurar scripts globales.
- Configurar PostgreSQL con Docker Compose.
- Configurar Prisma.
- Configurar variables de entorno.
- Configurar testing inicial.
- Configurar GitHub Actions.
- Crear un endpoint de health check.
- Crear una pantalla inicial del frontend.
- Documentar cómo ejecutar el proyecto localmente.

### Resultado esperado

Los siguientes comandos deben existir y finalizar correctamente:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

La API debe responder correctamente mediante:

```http
GET /health
```

---

## Milestone 1 — Authentication

### Objetivo

Permitir que un usuario pueda registrarse, iniciar sesión y acceder a rutas protegidas.

### Incluye

- Modelo `User`.
- Registro mediante email y contraseña.
- Hashing seguro de contraseña.
- Inicio de sesión.
- Cierre de sesión.
- Persistencia de sesión.
- Endpoint para obtener el usuario autenticado.
- Protección de endpoints privados.
- Protección de rutas privadas en el frontend.
- Pantallas de registro e inicio de sesión.
- Tests de autenticación.

### Resultado esperado

Un usuario puede:

1. Registrarse.
2. Iniciar sesión.
3. Recargar la aplicación sin perder la sesión.
4. Consultar su información.
5. Cerrar sesión.
6. Ser rechazado al intentar acceder a una ruta protegida sin autenticación.

---

## Milestone 2 — Workspaces and members

### Objetivo

Permitir que los usuarios organicen su trabajo dentro de workspaces.

### Incluye

- Modelo `Workspace`.
- Modelo `WorkspaceMember`.
- Roles `OWNER` y `MEMBER`.
- Creación de workspaces.
- Listado de workspaces del usuario.
- Selección de workspace activo.
- Visualización de miembros.
- Incorporación de usuarios existentes mediante email.
- Validación de pertenencia al workspace.
- Validación de roles.
- Tests de aislamiento entre workspaces.

### Resultado esperado

Un usuario puede:

1. Crear un workspace.
2. Ser registrado automáticamente como `OWNER`.
3. Visualizar únicamente los workspaces a los que pertenece.
4. Agregar un usuario existente como `MEMBER`.
5. Visualizar los miembros.
6. No acceder a recursos de otro workspace.

---

## Milestone 3 — Projects and workflow statuses

### Objetivo

Permitir la creación y administración básica de projects dentro de un workspace.

### Incluye

- Modelo `Project`.
- Modelo `Status`.
- Creación de projects.
- Listado de projects por workspace.
- Visualización de un project.
- Edición de nombre y descripción.
- Archivado de projects.
- Creación automática de los status iniciales:

  - Backlog
  - Todo
  - In Progress
  - In Review
  - Done

- Validación de autorización.
- Tests principales.

### Resultado esperado

Un `OWNER` puede:

1. Crear un project.
2. Visualizarlo dentro del workspace.
3. Editarlo.
4. Archivarlo.

Al crear un project, el workflow inicial debe generarse automáticamente.

---

## Milestone 4 — Issue management

### Objetivo

Implementar la gestión principal de issues.

### Incluye

- Modelo `Issue`.
- Creación de issues.
- Visualización de una issue.
- Edición de título y descripción.
- Cambio de prioridad.
- Asignación y remoción de responsable.
- Validación de que el responsable pertenezca al workspace.
- Archivado de issues.
- Listado paginado de issues.
- Errores consistentes.
- Tests de reglas de negocio y autorización.

### Resultado esperado

Un miembro autorizado puede:

1. Crear una issue.
2. Editar su información.
3. Cambiar su prioridad.
4. Asignarla a un miembro.
5. Archivar la issue.
6. No asignarla a usuarios externos al workspace.

---

## Milestone 5 — Kanban board

### Objetivo

Implementar el flujo central de FlowBoard mediante un board Kanban persistente.

### Incluye

- Visualización de columnas según los status del project.
- Visualización de issues dentro de cada columna.
- Drag and drop.
- Movimiento de issues entre columnas.
- Reordenamiento dentro de una columna.
- Persistencia de `statusId` y `position`.
- Optimistic updates.
- Rollback ante errores.
- Validación de autorización.
- Manejo de concurrencia básica.
- Tests de movimiento y reordenamiento.
- Test end-to-end del flujo principal del board.

### Resultado esperado

Un miembro autorizado puede:

1. Visualizar el board.
2. Mover una issue a otra columna.
3. Reordenar una issue.
4. Recargar la página y conservar el orden.
5. Recuperar la interfaz anterior cuando una operación falla.

---

## Milestone 6 — Filters and search

### Objetivo

Permitir que los usuarios encuentren y segmenten issues.

### Incluye

- Búsqueda por texto.
- Filtro por status.
- Filtro por prioridad.
- Filtro por responsable.
- Combinación de filtros.
- Sincronización de filtros con la URL cuando resulte práctico.
- Estados vacíos.
- Tests de filtros principales.

### Resultado esperado

El usuario puede combinar filtros sin recibir issues fuera del project o workspace actual.

---

## Milestone 7 — Comments and activity

### Objetivo

Incorporar colaboración y trazabilidad básica dentro de una issue.

### Incluye

- Modelo `Comment`.
- Modelo `Activity`.
- Creación de comentarios.
- Listado de comentarios.
- Registro de actividades:

  - creación de issue;
  - cambio de status;
  - cambio de prioridad;
  - cambio de responsable;
  - creación de comentario;
  - archivado de issue.

- Visualización cronológica dentro del detalle de la issue.
- Tests principales.

### Resultado esperado

Un usuario autorizado puede:

1. Comentar una issue.
2. Visualizar comentarios.
3. Consultar cambios importantes.
4. Identificar autor y fecha de cada evento.

---

## Milestone 8 — Quality and deployment

### Objetivo

Preparar el MVP para ser presentado y utilizado fuera del entorno local.

### Incluye

- Revisión de autorización.
- Revisión de aislamiento entre workspaces.
- Revisión de errores de API.
- Revisión de accesibilidad básica.
- Tests end-to-end del flujo completo.
- Seed de datos de demostración.
- CI completo.
- Deploy del frontend.
- Deploy del backend.
- Deploy de PostgreSQL.
- Variables de entorno de producción.
- README final.
- Capturas o demo.
- Diagrama de arquitectura.
- Registro del benchmark de desarrollo asistido por IA.

### Resultado esperado

El flujo principal del MVP funciona de principio a fin en un entorno desplegado.

---

## Orden obligatorio

Los milestones deben abordarse en este orden:

```text
0. Repository foundation
1. Authentication
2. Workspaces and members
3. Projects and workflow statuses
4. Issue management
5. Kanban board
6. Filters and search
7. Comments and activity
8. Quality and deployment
```

Un milestone puede revelar cambios necesarios en uno anterior, pero no se debe ampliar el alcance sin actualizar primero la documentación correspondiente.

---

## Regla de implementación

Cada milestone debe seguir este proceso:

```text
Specification
    ↓
Technical design
    ↓
Tasks
    ↓
Implementation
    ↓
Validation
    ↓
Review
```

No se debe implementar todo el roadmap mediante un único prompt o una única ejecución del agente.

Cada milestone debe dividirse en cambios pequeños y verificables.

---

## Primer milestone a implementar

El primer milestone será:

```text
Milestone 0 — Repository foundation
```

Antes de generar código, se debe crear su specification, diseño técnico y lista de tareas.
