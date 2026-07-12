# FlowBoard — Alcance del MVP

## Versión

MVP v0.1

## Objetivo

Construir una primera versión funcional de FlowBoard que permita a un usuario organizar un proyecto mediante un board Kanban persistente.

El MVP debe validar el flujo principal del producto sin intentar replicar todas las funcionalidades de Jira, Linear o Trello.

---

## Flujo principal

El usuario debe poder:

1. Registrarse e iniciar sesión.
2. Crear un workspace.
3. Crear un project dentro del workspace.
4. Visualizar un conjunto inicial de status.
5. Crear una issue.
6. Editar una issue.
7. Asignar prioridad y responsable.
8. Visualizar las issues en un board Kanban.
9. Mover una issue entre columnas.
10. Filtrar issues.
11. Consultar actividad básica.

---

## Funcionalidades incluidas

### Authentication

- Registro mediante email y contraseña.
- Inicio de sesión.
- Cierre de sesión.
- Persistencia de sesión.
- Protección de rutas privadas.
- Hashing seguro de contraseñas.

No se incluirá recuperación de contraseña en esta versión.

---

### Workspace

- Crear un workspace.
- Listar los workspaces del usuario.
- Seleccionar un workspace activo.
- Visualizar los miembros del workspace.

Al crear un workspace, el usuario será registrado como `OWNER`.

---

### Workspace members

Roles iniciales:

- `OWNER`
- `MEMBER`

Permisos:

#### OWNER

- Administrar el workspace.
- Crear projects.
- Agregar miembros.
- Crear, editar y archivar issues.

#### MEMBER

- Visualizar projects.
- Crear issues.
- Editar issues.
- Mover issues.
- Comentar issues.

La invitación real mediante email queda fuera del MVP.

Para simplificar, el `OWNER` podrá agregar un usuario existente mediante su email.

---

### Project

- Crear un project.
- Listar los projects de un workspace.
- Visualizar un project.
- Editar nombre y descripción.
- Archivar un project.

Al crear un project, el sistema debe crear automáticamente los siguientes status:

1. Backlog
2. Todo
3. In Progress
4. In Review
5. Done

La administración personalizada de status queda fuera del MVP.

---

### Issue

Una issue tendrá:

- identificador;
- título;
- descripción opcional;
- status;
- prioridad;
- responsable opcional;
- creador;
- project;
- posición dentro del status;
- fecha de creación;
- fecha de actualización;
- fecha de archivado opcional.

Prioridades disponibles:

- `NO_PRIORITY`
- `LOW`
- `MEDIUM`
- `HIGH`
- `URGENT`

El usuario podrá:

- crear una issue;
- visualizar una issue;
- editar título y descripción;
- cambiar prioridad;
- asignar o remover responsable;
- mover la issue a otro status;
- reordenarla dentro de una columna;
- archivarla.

Las issues archivadas no deben aparecer en el board principal.

---

### Board Kanban

El board debe:

- mostrar una columna por cada status;
- mostrar las issues correspondientes;
- permitir mover issues entre columnas;
- permitir reordenar issues dentro de una columna;
- persistir status y posición;
- restaurar el estado anterior cuando una actualización optimista falle;
- mostrar loading, empty y error states.

El board no tendrá personalización visual de columnas en el MVP.

---

### Filtros

El usuario podrá filtrar las issues por:

- texto;
- status;
- prioridad;
- responsable.

Los filtros podrán combinarse.

No es obligatorio persistir los filtros después de cerrar la sesión.

---

### Comments

El usuario podrá:

- agregar comentarios a una issue;
- visualizar los comentarios;
- identificar autor y fecha.

No se incluirán:

- edición de comentarios;
- eliminación de comentarios;
- menciones;
- reacciones;
- archivos adjuntos.

---

### Activity log

El sistema registrará como mínimo:

- creación de una issue;
- cambio de status;
- cambio de prioridad;
- cambio de responsable;
- archivado de una issue;
- creación de un comentario.

La actividad estará disponible dentro del detalle de la issue.

No habrá un feed global del workspace en el MVP.

---

## Autorización

Toda operación debe verificar:

1. Que el usuario esté autenticado.
2. Que el usuario pertenezca al workspace.
3. Que el recurso pertenezca al workspace correcto.
4. Que el rol del usuario permita realizar la operación.

Un usuario nunca debe poder acceder a información de otro workspace mediante la modificación manual de identificadores.

---

## Requisitos de calidad

El MVP debe incluir:

- validación de inputs;
- errores de API consistentes;
- TypeScript strict mode;
- migraciones de base de datos;
- tests para reglas críticas;
- integration tests para endpoints principales;
- al menos un flujo end-to-end;
- Docker Compose para PostgreSQL;
- lint;
- typecheck;
- build de producción;
- documentación básica para ejecutar el proyecto.

---

## Flujo end-to-end obligatorio

Debe existir un test que compruebe este recorrido:

1. Registrar un usuario.
2. Crear un workspace.
3. Crear un project.
4. Crear una issue.
5. Visualizarla en el board.
6. Moverla a `In Progress`.
7. Editar su prioridad.
8. Agregar un comentario.
9. Visualizar las actividades registradas.
10. Archivar la issue.

---

## Fuera del alcance

El MVP no incluirá:

- OAuth;
- recuperación de contraseña;
- verificación de email;
- invitaciones reales mediante email;
- aplicación móvil;
- notificaciones push;
- notificaciones por email;
- archivos adjuntos;
- menciones;
- reacciones;
- subtasks;
- dependencias entre issues;
- labels personalizadas;
- sprints;
- estimaciones;
- diagramas de Gantt;
- automatizaciones;
- integración con GitHub o GitLab;
- búsqueda global;
- activity feed global;
- administración personalizada del workflow;
- billing;
- planes pagos;
- permisos personalizados;
- actualizaciones en tiempo real mediante WebSocket.

---

## Criterio de finalización

El MVP estará completo cuando un usuario pueda ejecutar el flujo principal de forma persistente, autorizada y desplegada.

No se considerará terminado únicamente porque las pantallas existan.

También deberán cumplirse:

- tests relevantes pasando;
- lint pasando;
- typecheck pasando;
- builds de producción pasando;
- frontend y backend desplegados;
- base de datos desplegada;
- README actualizado;
- flujo end-to-end verificado.
