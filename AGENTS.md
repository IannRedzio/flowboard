# AGENTS.md

## Descripción del proyecto

FlowBoard es una aplicación web liviana de gestión de proyectos inspirada en Linear, Jira y Trello.

Permitirá que equipos pequeños y desarrolladores independientes puedan:

- crear workspaces;
- organizar proyectos;
- gestionar issues;
- asignar responsables;
- configurar workflows;
- visualizar trabajo mediante tableros Kanban;
- colaborar mediante comentarios;
- consultar un historial de actividad.

La visión y el alcance general del producto están documentados en:

```text
docs/product-brief.md
```

Este archivo define las reglas de ingeniería y colaboración que deben respetar los agentes de IA dentro del repositorio.

Los requisitos funcionales específicos deben documentarse por separado mediante specifications.

ATENCION => EN LA TERMINAL SIEMPRE ANTES DE EJECUTAR ALGO USAR nvm use 22

---

## Idioma del proyecto

El idioma principal de comunicación y documentación del proyecto es el español.

Deben escribirse en español:

- las specifications funcionales;
- los documentos de diseño técnico;
- las listas de tareas;
- la documentación del repositorio;
- los criterios de aceptación;
- los comentarios dentro del código;
- los mensajes y explicaciones proporcionados por los agentes;
- las descripciones de issues y pull requests;
- los mensajes de error destinados al usuario final;
- los mensajes de validación visibles para el usuario;
- los textos de la interfaz.

Deben mantenerse en inglés:

- los nombres de variables;
- los nombres de funciones y métodos;
- los nombres de clases, interfaces y tipos;
- los nombres de archivos y directorios relacionados con código;
- los endpoints y contratos técnicos;
- los nombres de tablas y columnas de la base de datos;
- los comandos;
- las palabras reservadas de los lenguajes;
- los nombres oficiales de librerías y tecnologías;
- los términos técnicos cuya traducción resulte poco natural o pueda generar ambigüedad.

Ejemplo correcto:

```ts
/**
 * Actualiza el estado de una issue y registra la actividad correspondiente.
 */
async function updateIssueStatus(
  issueId: string,
  targetStatusId: string,
): Promise<Issue> {
  // Verificamos que el usuario tenga acceso al proyecto.
}
```

Los agentes no deben cambiar al inglés durante una conversación, documentación o specification, salvo que el usuario lo solicite explícitamente.

---

## Flujo de trabajo de los agentes

Antes de modificar código, el agente debe:

1. Leer este archivo.
2. Leer `docs/product-brief.md`.
3. Inspeccionar los archivos relevantes del repositorio.
4. Comprender el comportamiento solicitado y sus restricciones.
5. Identificar los componentes afectados.
6. Presentar un plan conciso para cambios no triviales.
7. Señalar riesgos, ambigüedades o suposiciones importantes.
8. Implementar únicamente el alcance solicitado.

Para desarrollar una feature, el agente debe:

1. Leer la specification correspondiente.
2. Leer el diseño técnico asociado.
3. Leer la lista de tareas.
4. Trabajar sobre una tarea o grupo cohesivo de tareas a la vez.
5. Implementar únicamente lo definido en esos documentos.
6. Ejecutar las validaciones requeridas.
7. Revisar el diff resultante.
8. Actualizar el estado de la tarea solamente después de verificarla.

No se debe comenzar a implementar una feature mediana o grande sin una specification existente.

Los bugs pequeños, ajustes aislados y tareas de mantenimiento pueden resolverse mediante un plan breve sin crear una specification completa.

---

## Comportamiento esperado de los agentes

Los agentes deben:

- inspeccionar el código antes de proponer cambios;
- reutilizar patrones ya existentes cuando sean adecuados;
- explicar decisiones importantes;
- mantener el alcance controlado;
- evitar cambios no relacionados;
- ejecutar comandos reales antes de afirmar que una validación pasó;
- informar claramente cualquier limitación;
- detenerse y señalar inconsistencias entre el código y las specifications;
- priorizar código simple, legible y mantenible.

Los agentes no deben:

- asumir que un comportamiento existe sin verificarlo;
- inventar requisitos;
- modificar una specification para justificar una implementación incorrecta;
- introducir dependencias sin explicar la necesidad;
- realizar refactors amplios dentro de una feature no relacionada;
- afirmar que tests o builds pasaron sin haberlos ejecutado;
- ocultar errores o warnings relevantes;
- eliminar datos o archivos sin una justificación explícita;
- modificar archivos fuera del alcance sin informarlo;
- generar abstracciones anticipadas sin una necesidad concreta.

---

## Stack tecnológico previsto

### Repositorio

- pnpm
- pnpm workspaces
- TypeScript con strict mode
- configuración compartida cuando resulte útil

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- dnd-kit

### Backend

- NestJS
- TypeScript
- Prisma
- PostgreSQL
- Validation Pipe de NestJS y Zod cuando corresponda

### Testing

- Vitest o Jest para unit tests
- Supertest para integration tests de la API
- Playwright para los flujos end-to-end críticos

### Infraestructura

- Docker Compose para dependencias locales
- GitHub Actions para continuous integration
- variables de entorno para configuración
- deploy independiente del frontend y backend cuando corresponda

No se deben reemplazar tecnologías principales ni agregar herramientas importantes sin explicar:

- el problema que resuelven;
- el impacto técnico;
- el costo de mantenimiento;
- las alternativas evaluadas.

---

## Estructura prevista del repositorio

```text
apps/
├── api/
└── web/

packages/
├── config/
├── shared/
└── types/

docs/
└── product-brief.md

openspec/
├── specs/
└── changes/

AGENTS.md
docker-compose.yml
package.json
pnpm-workspace.yaml
```

Esta es una estructura prevista, no una obligación de crear todos los directorios desde el inicio.

No deben crearse:

- packages vacíos;
- capas sin responsabilidades reales;
- abstracciones sin uso;
- interfaces que tengan una sola implementación sin una razón concreta;
- configuraciones anticipadas que todavía no sean necesarias.

La estructura debe evolucionar conforme aparezcan necesidades reales.

---

## Reglas generales de ingeniería

- Utilizar TypeScript con strict mode.
- Evitar `any`.
- Cuando `any` sea inevitable, mantener su alcance reducido y explicar el motivo.
- Utilizar tipos explícitos en los límites de la aplicación.
- Validar toda entrada externa.
- Mantener funciones, clases y módulos enfocados.
- Utilizar nombres basados en conceptos del dominio.
- Evitar abstracciones prematuras.
- Evitar duplicación de reglas de negocio.
- No colocar reglas de negocio únicamente en el frontend.
- Mantener el dominio desacoplado de frameworks cuando resulte práctico.
- No exponer directamente modelos de base de datos como contratos de API.
- No mezclar refactors no relacionados con una feature.
- Eliminar código muerto introducido o descubierto durante el cambio.
- Mantener compatibilidad hacia atrás salvo que la specification permita romperla.
- Preferir soluciones simples antes que patrones innecesarios.
- No introducir complejidad únicamente para demostrar arquitectura.

---

## Convenciones de código

Los nombres de código deben utilizar inglés.

Ejemplos:

```ts
class CreateIssueUseCase {}

interface IssueRepository {}

function updateIssueStatus() {}

const workspaceMember = await memberRepository.findByUserId(userId);
```

Los comentarios deben explicar la intención o el motivo, no describir literalmente lo que hace cada línea.

Ejemplo incorrecto:

```ts
// Incrementamos el índice.
index++;
```

Ejemplo correcto:

```ts
// Conservamos un espacio entre posiciones para permitir reordenamientos
// sin actualizar todas las issues de la columna.
position += POSITION_GAP;
```

No agregar comentarios innecesarios en código evidente.

---

## Reglas del backend

- Los controllers deben mantenerse livianos.
- Los controllers deben resolver únicamente cuestiones de transporte HTTP.
- La lógica de negocio debe vivir en services, application services o use cases.
- No acceder directamente a Prisma desde los controllers.
- Los detalles específicos de Prisma deben permanecer en la capa de persistencia.
- Los DTO no deben utilizarse como entidades de dominio.
- Todas las entradas deben validarse.
- Las respuestas y errores de la API deben utilizar una estructura consistente.
- Todos los endpoints de listado deben considerar paginación.
- Todas las queries deben considerar aislamiento por workspace.
- Las mutaciones deben validar autenticación y autorización.
- Las operaciones con múltiples escrituras relacionadas deben utilizar transacciones.
- No capturar excepciones para ignorarlas silenciosamente.
- No devolver stack traces ni detalles internos de infraestructura.
- No revelar la existencia de recursos a usuarios sin acceso.
- No registrar tokens, contraseñas ni información sensible.
- Las operaciones importantes deben ser idempotentes cuando exista riesgo de repetición.
- Las actualizaciones concurrentes deben analizar posibles race conditions.

---

## Arquitectura del backend

Se debe priorizar una arquitectura clara sin introducir capas innecesarias.

Separación orientativa:

```text
presentation
    ↓
application
    ↓
domain
    ↓
infrastructure
```

### Presentation

Responsable de:

- controllers;
- DTO;
- validaciones de transporte;
- serialización;
- códigos HTTP.

### Application

Responsable de:

- casos de uso;
- orquestación;
- validaciones de autorización;
- coordinación de repositorios;
- transacciones;
- eventos de aplicación.

### Domain

Responsable de:

- entidades;
- value objects;
- reglas de negocio;
- invariantes;
- contratos relevantes.

### Infrastructure

Responsable de:

- Prisma;
- PostgreSQL;
- repositorios concretos;
- servicios externos;
- configuración técnica.

Esta separación puede simplificarse cuando una feature sea pequeña.

No crear una clase o interfaz por cada operación de forma automática. La arquitectura debe aportar claridad, no ceremonia.

---

## Reglas del frontend

- Separar server state de UI state.
- Utilizar TanStack Query para datos remotos.
- Utilizar React Hook Form y Zod para formularios.
- Evitar global state cuando el estado pueda permanecer local.
- Mantener componentes pequeños y enfocados.
- No colocar reglas críticas únicamente dentro de componentes.
- Utilizar componentes reutilizables solamente cuando exista reutilización real.
- Evitar prop drilling excesivo.
- Manejar explícitamente todos los estados asíncronos:

  - loading;
  - empty;
  - error;
  - success.

- Utilizar optimistic updates únicamente cuando exista rollback definido.
- Mantener accesibilidad básica mediante HTML semántico.
- Permitir navegación mediante teclado en interacciones importantes.
- No hardcodear valores que pertenezcan a contratos compartidos.
- No duplicar manualmente tipos que puedan compartirse de forma segura.
- Evitar componentes gigantes que combinen fetching, lógica y presentación.

---

## Reglas para el board Kanban

El board es una funcionalidad central del producto.

Los cambios relacionados deben considerar:

- persistencia del estado;
- persistencia del orden;
- concurrencia;
- optimistic updates;
- rollback ante errores;
- autorización;
- accesibilidad;
- consistencia entre columnas;
- actualización del activity log.

Mover una issue debe producir una operación consistente.

No debe ocurrir que:

- la interfaz muestre una posición que no existe en el backend;
- una issue aparezca en dos columnas;
- una issue desaparezca después de un error;
- se permita mover una issue a un proyecto distinto;
- un usuario sin permisos pueda modificar el board.

El mecanismo de ordenamiento debe documentarse en el diseño técnico antes de implementarse.

---

## Seguridad y multi-tenancy

- Toda operación protegida debe verificar al usuario autenticado.
- Todo recurso de un workspace debe estar asociado a ese workspace.
- No confiar en identificadores enviados por el cliente.
- Verificar que el usuario pertenezca al workspace correspondiente.
- Verificar permisos antes de leer o modificar recursos.
- Filtrar queries por `workspaceId` cuando corresponda.
- No permitir acceso cruzado entre workspaces.
- Nunca registrar contraseñas, access tokens, refresh tokens o secrets.
- Obtener secrets mediante variables de entorno.
- No commitear archivos `.env` con credenciales reales.
- Almacenar contraseñas únicamente mediante hashing seguro.
- No devolver información sensible innecesaria.
- No revelar si un recurso ajeno existe.
- Aplicar rate limiting en endpoints sensibles cuando resulte necesario.
- Validar uploads antes de incorporarlos en futuras versiones.
- Considerar protección CSRF si se utilizan cookies para autenticación.
- Configurar correctamente CORS según el entorno.

---

## Principios iniciales de modelado

Estas reglas son restricciones iniciales, no specifications completas:

- Un `User` puede pertenecer a múltiples `Workspace`.
- Un `Workspace` puede tener múltiples `User`.
- La relación entre ambos debe representarse mediante `WorkspaceMember`.
- Un `Workspace` puede tener múltiples `Project`.
- Un `Project` pertenece exactamente a un `Workspace`.
- Una `Issue` pertenece exactamente a un `Project`.
- Una `Issue` puede tener un responsable.
- El responsable debe ser miembro del workspace.
- Los estados del workflow deben persistirse como datos.
- Los estados no deben implementarse como un enum rígido de TypeScript.
- Cada proyecto puede tener su propio conjunto de estados.
- Las issues pueden archivarse en lugar de eliminarse físicamente.
- Las operaciones importantes deben poder generar registros de `Activity`.
- La prioridad puede representarse mediante un conjunto limitado de valores.
- Las relaciones deben proteger la integridad referencial.
- Las fechas deben almacenarse de manera consistente en UTC.

El comportamiento detallado debe definirse en las specifications correspondientes.

---

## Reglas para specifications

Las specifications definen comportamiento observable, no detalles de implementación.

Cada specification debe incluir:

- contexto;
- objetivo;
- actores;
- comportamiento esperado;
- requisitos funcionales;
- reglas de autorización;
- validaciones;
- casos límite;
- criterios de aceptación;
- escenarios de error;
- comportamiento fuera del alcance.

Ejemplo:

```text
CUANDO un miembro autorizado mueve una issue a otra columna,
EL SISTEMA DEBE actualizar su estado y posición.

CUANDO el usuario no pertenece al workspace,
EL SISTEMA DEBE rechazar la operación sin modificar la issue.

CUANDO la operación se completa correctamente,
EL SISTEMA DEBE registrar una actividad.
```

Las specifications no deben incluir decisiones como:

- qué ORM utilizar;
- cómo organizar carpetas;
- qué patrón de diseño implementar;
- qué librería utilizar;
- cómo escribir una query.

Esas decisiones pertenecen al diseño técnico.

Cuando el código y una specification no coincidan, el agente debe informar la diferencia antes de modificar cualquiera de los dos.

---

## Reglas para documentos de diseño

El documento de diseño debe explicar cómo se implementará una specification.

Debe incluir, cuando corresponda:

- componentes afectados;
- modelo de datos;
- endpoints;
- contratos;
- decisiones de arquitectura;
- autorización;
- estrategia de validación;
- estrategia de errores;
- transacciones;
- concurrencia;
- testing;
- observabilidad;
- migraciones;
- riesgos;
- alternativas descartadas.

Las decisiones relevantes deben explicar el motivo.

Ejemplo:

```text
Se utilizará una columna position con valores espaciados para permitir
reordenamientos sin actualizar todas las issues de la columna.
```

No documentar decisiones triviales que puedan comprenderse directamente desde el código.

---

## Reglas para listas de tareas

Las tareas deben ser:

- pequeñas;
- verificables;
- ordenadas;
- independientes cuando sea posible;
- asociadas a una specification;
- suficientemente concretas para saber cuándo están terminadas.

Ejemplo:

```text
- [ ] Crear el modelo Project en Prisma.
- [ ] Agregar la migración correspondiente.
- [ ] Implementar CreateProjectUseCase.
- [ ] Exponer POST /projects.
- [ ] Agregar validaciones de entrada.
- [ ] Agregar tests de autorización.
```

Una tarea no debe considerarse terminada solamente porque exista código.

Debe cumplir:

- comportamiento implementado;
- tests correspondientes;
- validaciones ejecutadas;
- diff revisado.

---

## Testing

Los tests deben enfocarse en comportamiento observable y reglas relevantes.

Como mínimo se deben cubrir:

- autenticación;
- autorización;
- aislamiento entre workspaces;
- validación de input;
- flujos exitosos principales;
- escenarios de error importantes;
- cambios de estado;
- reordenamiento de issues;
- transacciones;
- bugs corregidos;
- permisos de miembros;
- contratos críticos de la API.

Evitar tests que:

- dependan excesivamente de detalles internos;
- mockeen toda la aplicación sin verificar comportamiento real;
- dupliquen la implementación;
- solo busquen aumentar cobertura;
- sean frágiles ante refactors internos válidos.

Una corrección de bug debe agregar un regression test cuando resulte práctico.

---

## Tipos de tests

### Unit tests

Utilizarlos para:

- reglas de negocio;
- servicios sin infraestructura;
- funciones puras;
- transformaciones;
- validaciones complejas.

### Integration tests

Utilizarlos para:

- endpoints;
- autorización;
- persistencia;
- repositorios;
- transacciones;
- integración con PostgreSQL.

### End-to-end tests

Utilizarlos para los flujos críticos:

1. registrarse o iniciar sesión;
2. crear un workspace;
3. crear un proyecto;
4. crear una issue;
5. visualizarla en el board;
6. moverla de columna;
7. editarla;
8. filtrarla;
9. consultar actividad.

No es necesario cubrir toda la interfaz con end-to-end tests.

---

## Manejo de errores

La API debe utilizar una estructura consistente de errores.

Formato orientativo:

```json
{
  "error": {
    "code": "ISSUE_NOT_FOUND",
    "message": "No se encontró la issue solicitada.",
    "details": null
  }
}
```

Los códigos internos deben mantenerse en inglés.

Los mensajes visibles para el usuario deben estar en español.

No utilizar mensajes técnicos como:

```text
PrismaClientKnownRequestError
Foreign key constraint failed
Cannot read properties of undefined
```

Los errores deben traducirse a conceptos del dominio cuando corresponda.

---

## Observabilidad

Las operaciones importantes deben poder diagnosticarse.

Cuando se incorpore observabilidad, considerar:

- logs estructurados;
- correlation ID;
- request ID;
- métricas;
- duración de requests;
- errores por endpoint;
- contexto de usuario y workspace sin exponer información sensible.

Los logs deben permitir responder:

- qué operación falló;
- en qué componente;
- para qué workspace;
- bajo qué request;
- cuál fue el resultado;
- si se produjo un rollback.

No agregar logs excesivos ni registrar payloads sensibles.

---

## Base de datos y migraciones

- Toda modificación del schema debe incluir una migración.
- Las migraciones deben revisarse antes de ejecutarse.
- Evitar cambios destructivos innecesarios.
- No editar una migración ya aplicada en un entorno compartido.
- Utilizar transacciones cuando varias escrituras deban completarse juntas.
- Agregar índices para queries reales, no de forma especulativa.
- Revisar índices en:

  - foreign keys;
  - filtros frecuentes;
  - ordenamientos;
  - búsquedas por workspace;
  - queries del board.

- Evitar queries N+1.
- No cargar colecciones completas cuando exista paginación.
- Utilizar soft deletion cuando lo defina la specification.

---

## API

Los endpoints deben seguir convenciones REST consistentes.

Ejemplos:

```text
POST   /workspaces
GET    /workspaces
GET    /workspaces/:workspaceId

POST   /projects
GET    /projects/:projectId
PATCH  /projects/:projectId

POST   /issues
GET    /issues/:issueId
PATCH  /issues/:issueId
DELETE /issues/:issueId
```

Las rutas anidadas deben utilizarse únicamente cuando aporten contexto real.

Ejemplo:

```text
GET /projects/:projectId/issues
```

No crear endpoints basados en acciones cuando una operación REST sea suficiente.

Cuando una operación represente un comportamiento específico del dominio, puede utilizarse una acción explícita.

Ejemplo:

```text
POST /issues/:issueId/archive
```

Los listados deben definir:

- paginación;
- filtros;
- ordenamiento;
- comportamiento ante parámetros inválidos;
- límites máximos.

---

## Git y alcance de los cambios

Los cambios deben ser pequeños y cohesivos.

Los agentes deben:

- revisar `git diff`;
- evitar incluir archivos no relacionados;
- no modificar formatos masivamente sin necesidad;
- no realizar commits salvo que se solicite;
- no reescribir historial;
- no utilizar comandos destructivos sin autorización;
- informar archivos generados automáticamente.

Convenciones sugeridas para commits:

```text
feat: add issue creation
fix: prevent cross-workspace access
docs: define product brief
test: cover issue status transitions
refactor: extract project authorization
chore: configure workspace tooling
```

Los mensajes de commit pueden mantenerse en inglés por tratarse de una convención técnica del repositorio.

---

## Validaciones obligatorias

Antes de considerar una tarea terminada, ejecutar los comandos relevantes:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Para cambios que afecten flujos críticos:

```bash
pnpm test:e2e
```

Cuando el monorepo esté configurado, se podrán utilizar filtros:

```bash
pnpm --filter api test
pnpm --filter api typecheck
pnpm --filter web lint
pnpm --filter web build
```

Si un comando todavía no existe, debe crearse durante la tarea de foundation correspondiente.

No se debe omitir una validación silenciosamente.

Cuando una validación falle:

1. Identificar si el fallo fue introducido por el cambio actual.
2. Corregir los fallos relacionados.
3. Informar los fallos previos o no relacionados.
4. No declarar la tarea terminada mientras fallen validaciones relevantes.

---

## Definition of Done

Una tarea se considera terminada únicamente cuando:

- el comportamiento solicitado está implementado;
- los criterios de aceptación se cumplen;
- la autenticación está contemplada cuando corresponde;
- la autorización está contemplada cuando corresponde;
- las entradas están validadas;
- los errores están manejados;
- los tests relevantes pasan;
- lint pasa;
- typecheck pasa;
- el build de producción pasa;
- el diff fue revisado;
- no existen cambios ajenos al alcance;
- la documentación fue actualizada cuando corresponde;
- no quedaron logs temporales;
- no quedaron comentarios de depuración;
- no quedaron placeholders innecesarios;
- no quedaron credenciales o secrets;
- las tareas correspondientes fueron actualizadas.

---

## Comunicación al comenzar una tarea

Antes de implementar un cambio no trivial, el agente debe comunicar:

- qué entendió;
- qué archivos o módulos espera afectar;
- cuál será el enfoque;
- qué riesgos existen;
- qué suposiciones está realizando;
- qué queda fuera del alcance.

La comunicación debe ser breve y concreta.

---

## Comunicación al finalizar una tarea

Al finalizar, el agente debe informar:

- qué se modificó;
- qué decisiones relevantes se tomaron;
- qué comandos se ejecutaron;
- cuáles fueron los resultados;
- qué tests se agregaron;
- qué limitaciones permanecen;
- si hubo desviaciones respecto de la specification;
- si existe trabajo pendiente.

Ejemplo:

```text
Se implementó la creación de projects y su validación por workspace.

Validaciones ejecutadas:
- pnpm --filter api lint
- pnpm --filter api typecheck
- pnpm --filter api test

Todas finalizaron correctamente.

Queda fuera del alcance de esta tarea la edición y eliminación de projects.
```

No afirmar que una validación pasó si no fue ejecutada realmente.

---

## Prioridad de las fuentes de verdad

Cuando existan instrucciones contradictorias, utilizar este orden:

1. solicitud explícita actual del usuario;
2. specification de la feature;
3. diseño técnico aprobado;
4. este archivo `AGENTS.md`;
5. convenciones existentes del repositorio;
6. decisiones inferidas por el agente.

El agente debe informar cualquier contradicción importante antes de continuar.
