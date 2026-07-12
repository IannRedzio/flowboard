# Desarrollo local

Esta guía documenta comandos operativos mínimos para levantar dependencias locales durante la foundation del repositorio.

## Variables de entorno de la API

La API carga `apps/api/.env` sólo durante su inicio local. Crealo a partir del ejemplo:

```bash
cp apps/api/.env.example apps/api/.env
```

`apps/api/.env.example` documenta las variables propias de la API:

- `NODE_ENV`: entorno de ejecución. Puede ser `development`, `test` o `production`; el valor default es `development`.
- `PORT`: puerto HTTP de la API; el valor default es `3001`.
- `DATABASE_URL`: URL de conexión PostgreSQL. Debe usar una URL válida de PostgreSQL.

El `.env.example` de la raíz corresponde exclusivamente a Docker Compose; no configura el runtime de la API. Ambos archivos `.env` locales están excluidos de Git.

## PostgreSQL local

PostgreSQL se ejecuta mediante Docker Compose usando valores locales no sensibles definidos en `.env.example`.

### Preparar variables locales

Copiá el archivo de ejemplo antes de iniciar Docker Compose:

```bash
cp .env.example .env
```

El archivo `.env` queda fuera de Git y puede ajustarse para tu entorno local.

### Iniciar PostgreSQL

```bash
docker compose up -d
```

Por defecto, PostgreSQL queda disponible en el puerto local `5432`.

Si ese puerto ya está ocupado, usá un override temporal sin modificar archivos:

```bash
POSTGRES_PORT=15432 docker compose up -d
```

### Comprobar estado y health check

```bash
docker compose ps
```

El contenedor `flowboard-postgres` debe aparecer con estado `healthy`.

Para consultar el health check directamente:

```bash
docker inspect --format='{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}' flowboard-postgres
```

La salida esperada es:

```text
running healthy
```

### Comprobar conexión con `psql`

```bash
docker exec flowboard-postgres psql \
  -U flowboard_local_user \
  -d flowboard_local \
  -c "select 1 as connection_ok;"
```

La consulta debe devolver una fila con `connection_ok = 1`.

### Detener sin eliminar datos

Para detener y eliminar los contenedores sin borrar el volumen persistente:

```bash
docker compose down
```

El volumen `flowboard_postgres_data` conserva los datos locales para el próximo inicio.

### Reiniciar completamente

Usá este comando solamente cuando quieras borrar también los datos locales de PostgreSQL:

```bash
docker compose down -v
```

Esto elimina el volumen persistente y fuerza a PostgreSQL a inicializarse desde cero en el próximo `docker compose up -d`.
