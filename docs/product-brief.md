# FlowBoard — Product Brief

## Visión del producto

FlowBoard es una aplicación web de gestión de proyectos inspirada en herramientas como Linear, Jira y Trello.

Su objetivo es permitir que equipos pequeños y desarrolladores independientes organicen proyectos, distribuyan tareas y visualicen el avance del trabajo mediante tableros Kanban simples, rápidos y fáciles de usar.

FlowBoard no busca replicar toda la complejidad de Jira. Busca ofrecer una experiencia enfocada en las funcionalidades esenciales de gestión de proyectos.

---

## Problema

Los equipos pequeños suelen necesitar una herramienta para:

- organizar proyectos;
- registrar tareas;
- asignar responsables;
- visualizar el estado del trabajo;
- identificar tareas bloqueadas o atrasadas;
- mantener un historial básico de actividad.

Muchas herramientas existentes ofrecen demasiadas configuraciones, pantallas y funcionalidades para proyectos pequeños.

FlowBoard busca resolver este problema con una experiencia más simple y directa.

---

## Usuarios objetivo

### Equipos pequeños de desarrollo

Equipos de entre dos y diez personas que necesitan organizar tareas y seguir el avance de uno o varios proyectos.

### Desarrolladores independientes

Personas que trabajan en side-projects y necesitan gestionar tareas, prioridades y estados sin utilizar una herramienta excesivamente compleja.

### Equipos de producto pequeños

Equipos que necesitan un tablero compartido para organizar trabajo, asignar responsables y visualizar el progreso.

---

## Propuesta de valor

FlowBoard permite crear un workspace, organizar proyectos y gestionar issues desde un tablero Kanban configurable.

La aplicación prioriza:

- simplicidad;
- velocidad;
- claridad visual;
- colaboración;
- trazabilidad de cambios;
- buena experiencia de desarrollo y mantenimiento.

---

## Conceptos principales

### User

Persona que utiliza la aplicación.

### Workspace

Espacio compartido que agrupa usuarios y proyectos.

### Project

Proyecto perteneciente a un workspace.

### Issue

Unidad de trabajo perteneciente a un proyecto.

Una issue puede representar:

- una tarea;
- un bug;
- una mejora;
- una investigación.

### Status

Estado configurable dentro del workflow de un proyecto.

Ejemplos:

- Backlog
- Todo
- In Progress
- In Review
- Done

### Board

Vista Kanban que organiza las issues según su estado.

### Activity

Registro de una acción relevante ocurrida dentro de un proyecto o issue.

---

## Experiencia principal

El flujo principal del producto será:

1. El usuario crea una cuenta o inicia sesión.
2. El usuario crea un workspace.
3. El usuario crea un proyecto.
4. El proyecto recibe un conjunto inicial de estados.
5. El usuario crea issues.
6. Las issues aparecen en el board.
7. El usuario mueve issues entre columnas.
8. Los cambios quedan persistidos.
9. El sistema registra las actividades importantes.

---

## Principios del producto

### Simple antes que completo

No agregar funcionalidades únicamente porque otras herramientas las tengan.

### Funcionalidad antes que configuración

El usuario debe poder comenzar a utilizar el producto sin realizar configuraciones complejas.

### Acciones rápidas

Las operaciones frecuentes deben necesitar pocos pasos.

### Comportamiento predecible

Las acciones del usuario deben producir resultados claros y consistentes.

### Alcance controlado

Cada feature debe poder justificarse por una necesidad concreta del usuario.

---

## Objetivo del MVP

El MVP debe permitir que un usuario pueda:

- autenticarse;
- crear un workspace;
- crear un proyecto;
- crear, editar y archivar issues;
- asignar estados, prioridades y responsables;
- visualizar issues en un board Kanban;
- mover issues entre estados;
- filtrar y buscar issues;
- visualizar actividad básica.

---

## Fuera del alcance inicial

El MVP no incluirá:

- aplicación móvil;
- chat en tiempo real;
- videollamadas;
- diagramas de Gantt;
- gestión avanzada de sprints;
- automatizaciones configurables;
- integraciones con GitHub o GitLab;
- notificaciones push;
- archivos adjuntos;
- dependencias entre issues;
- facturación;
- permisos personalizados extremadamente detallados.

Estas funcionalidades podrán evaluarse después de completar y validar el MVP.

---

## Criterios de éxito del MVP

El MVP será exitoso cuando un usuario pueda completar este flujo:

1. Registrarse.
2. Crear un workspace.
3. Crear un proyecto.
4. Crear una issue.
5. Visualizarla en el board.
6. Moverla a otro estado.
7. Editarla y asignarle un responsable.
8. Filtrarla por estado, prioridad o responsable.
9. Consultar el historial básico de actividad.

Todo el flujo debe funcionar de forma persistente, validada y protegida mediante autorización.

---

## Objetivo técnico del proyecto

El proyecto también funcionará como experimento de desarrollo asistido por IA.

Se medirán:

- tiempo de planificación;
- tiempo de implementación;
- cantidad de prompts;
- cantidad de correcciones manuales;
- errores detectados;
- tests generados;
- cumplimiento de las especificaciones;
- calidad final del código;
- tiempo total hasta obtener una versión desplegable.

El objetivo no es solamente desarrollar rápido, sino reducir el tiempo manteniendo calidad, seguridad y mantenibilidad.
