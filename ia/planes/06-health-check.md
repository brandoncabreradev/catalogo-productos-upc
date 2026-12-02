# HU-E2 - Monitoreo de salud

## Herramienta utilizada

Codex CLI (OpenAI)

## Objetivo

Implementar un mecanismo de monitoreo que permita
comprobar el estado de la API y su conexión con PostgreSQL,
cumpliendo los criterios de aceptación de la HU-E2.

## Análisis del requerimiento

Según la revisión del PDF realizada por Codex, la HU-E2
corresponde a una historia de usuario adicional ubicada
en la página 8, sección 8.

Los criterios de aceptación son:

- Exponer un endpoint /health que reporte el estado
  de la API y su conexión con la base de datos.
- Utilizar dicho endpoint como healthcheck en Docker Compose.

## Estrategia de implementación

### Backend

- Creación de un módulo independiente de Health Check.
- Separación de responsabilidades entre controlador y servicio.
- Reutilización del servicio Prisma existente.
- Verificación de PostgreSQL mediante SELECT 1.
- Exposición del endpoint sin autenticación.
- Implementación de un límite de respuesta de 2 segundos.
- Manejo controlado de errores de conexión.
- Documentación de las respuestas mediante Swagger.
- Reutilización de las dependencias existentes.

### Docker

- Incorporación de un servicio backend mediante perfiles
  de Docker Compose.
- Creación de un Dockerfile con construcción multietapa.
- Creación de un archivo .dockerignore.
- Configuración del healthcheck mediante GET /health.
- Comunicación interna con PostgreSQL mediante db:5432.
- Conservación del healthcheck de PostgreSQL con pg_isready.
- Conservación de los servicios y volúmenes existentes.
- Configuración del puerto publicado mediante BACKEND_PORT.
- Conservación de la ejecución local de NestJS.

## Contrato del endpoint

### GET /health

Endpoint público que no requiere autenticación.

Respuesta HTTP 200:

```json
{
  "api": "up",
  "database": "up"
}
```

Respuesta HTTP 503:

```json
{
  "api": "up",
  "database": "down"
}
```

La API retorna HTTP 503 cuando la consulta a PostgreSQL
falla o supera el límite de respuesta establecido.

No se exponen credenciales ni detalles internos del error.

## Archivos creados y modificados

| Archivo | Responsabilidad |
|---|---|
| health.module.ts | Organización del módulo de monitoreo. |
| health.controller.ts | Exposición del endpoint público. |
| health.service.ts | Verificación de PostgreSQL. |
| health-response.dto.ts | Documentación de las respuestas. |
| app.module.ts | Integración del módulo Health Check. |
| configure-swagger.ts | Documentación del endpoint. |
| Dockerfile | Construcción de la imagen del backend. |
| .dockerignore | Control de archivos incluidos en la imagen. |
| docker-compose.yml | Configuración del backend y su healthcheck. |
| auth.e2e-spec.ts | Pruebas HTTP del endpoint. |
| eslint.config.mjs | Exclusión del cliente generado por Prisma. |
| README.md | Documentación de ejecución y monitoreo. |

## Evaluación de las propuestas

### Propuestas aceptadas

- Implementación de un módulo independiente.
- Reutilización del servicio Prisma.
- Uso de SELECT 1 para verificar la conectividad.
- Acceso público al endpoint de monitoreo.
- Uso de códigos HTTP 200 y 503.
- Establecimiento de un límite de respuesta de 2 segundos.
- Documentación del endpoint mediante Swagger.
- Incorporación del backend a Docker Compose mediante perfiles.
- Conservación del healthcheck existente de PostgreSQL.
- Conservación de los volúmenes y datos existentes.
- Incorporación de pruebas automatizadas.
- Exclusión del código generado por Prisma de ESLint.

### Propuestas modificadas

| Propuesta inicial | Implementación final | Justificación |
|---|---|---|
| Incorporar el backend a Docker Compose | Servicio mediante un perfil opcional | Conservar la ejecución local y evitar alterar innecesariamente el flujo de desarrollo. |
| Utilizar el puerto 3000 | Puerto publicado configurable mediante BACKEND_PORT | Evitar conflictos con instancias locales del backend. |
| Excluir Prisma generado mediante argumentos de ESLint | Exclusión permanente en eslint.config.mjs | Evitar errores de formato sobre código generado automáticamente. |

### Propuestas descartadas

Se evitó incorporar dependencias adicionales para el
monitoreo, debido a que la funcionalidad puede resolverse
mediante NestJS y Prisma.

No se incorporó el frontend a Docker Compose, ya que
no era necesario para cumplir los criterios de la HU-E2.

## Resultados reportados por Codex

| Validación | Resultado |
|---|---|
| Compilación del backend | Exitosa |
| ESLint | Exitoso |
| Pruebas unitarias | 3 exitosas |
| Pruebas HTTP | 27 exitosas |
| Acceso público a /health | Exitoso |
| Conexión disponible | HTTP 200 |
| Conexión interrumpida | HTTP 503 |
| Tiempo límite de respuesta | Verificado |
| Recuperación de la conexión | HTTP 200 |
| Construcción de imagen Docker | Exitosa |
| Estado inicial del contenedor | Healthy |
| Estado durante la interrupción | Unhealthy |
| Estado después de la recuperación | Healthy |
| Documentación Swagger | Verificada |
| Conservación de datos | Verificada |

La interrupción de la conexión se simuló aislando
temporalmente el contenedor del backend de la red de Docker.

Posteriormente, se restableció la conexión y se comprobó
la recuperación del servicio sin modificar los datos
de PostgreSQL.

## Incidencias identificadas y soluciones

### Permisos de acceso a Docker

La primera ejecución presentó restricciones de acceso
a la configuración y al servicio de Docker.

Se solicitaron los permisos correspondientes y se
continuó con las verificaciones.

### Conflictos de puertos

Se incorporó la variable BACKEND_PORT para configurar
el puerto publicado por Docker sin modificar el puerto
interno del backend.

Durante las pruebas se utilizó el puerto 3302.

### Formato del código generado por Prisma

Se actualizó la configuración de ESLint para excluir
el cliente generado automáticamente, evitando aplicar
reglas de formato sobre código no mantenido manualmente.

## Validación del desarrollador

### Fecha de validación

1 de diciembre de 2026.

Después de revisar la implementación generada por Codex,
se realizaron verificaciones locales para comprobar el
funcionamiento del Health Check, su integración con
Docker Compose y la estabilidad de las funcionalidades
existentes.

### Validaciones técnicas

| Comando | Resultado |
|---|---|
| `npm run build` | Compilación exitosa. |
| `npm test -- --runInBand` | 3 de 3 pruebas unitarias exitosas. |
| `npm run test:e2e -- --runInBand` | 27 de 27 pruebas E2E exitosas. |
| `docker compose ps` | Servicios en funcionamiento. |
| `Invoke-RestMethod http://localhost:3302/health` | Respuesta exitosa. |

### Validaciones del Health Check

| Prueba | Método de verificación | Resultado |
|---|---|---|
| Disponibilidad del endpoint GET /health | Swagger | HTTP 200 |
| Acceso sin autenticación | Swagger y pruebas E2E | Exitoso |
| Estado de la API | Swagger y PowerShell | up |
| Estado de PostgreSQL | Swagger y PowerShell | up |
| Ejecución de SELECT 1 | Prueba E2E | Exitosa |
| Manejo de errores de conexión | Prueba E2E | HTTP 503 |
| Protección de detalles internos del error | Prueba E2E | Exitosa |
| Tiempo límite de respuesta | Prueba E2E | Exitoso |
| Recuperación después de una consulta lenta | Prueba E2E | Exitosa |
| Documentación interactiva del endpoint | Swagger | Verificada |

### Validaciones de Docker Compose

| Servicio | Puerto publicado | Estado |
|---|---|---|
| Backend NestJS | 3302 | Healthy |
| PostgreSQL | 5432 | Healthy |
| Adminer | 8080 | Up |

Se comprobó que el backend ejecutado mediante Docker
reporta correctamente su estado de salud y mantiene
la conexión con PostgreSQL.

También se verificó el funcionamiento del endpoint
desde el backend local en el puerto 3000 mediante Swagger.

### Respuesta obtenida

HTTP 200 OK:

```json
{
  "api": "up",
  "database": "up"
}
```

### Validaciones de regresión

La ejecución completa de las pruebas automatizadas
permitió verificar que la incorporación del Health Check
no introdujo fallos en las pruebas existentes.

| Funcionalidad | Resultado |
|---|---|
| Importación y procesamiento del CSV | Exitoso |
| Autenticación JWT | Exitoso |
| Autorización por roles | Exitosa |
| Operaciones CRUD | Exitosas |
| Validaciones de productos | Exitosas |
| Manejo de UPC duplicado | Exitoso |
| Paginación y búsqueda | Exitosas |
| Configuración CORS | Exitosa |
| Health Check | Exitoso |

### Observaciones durante las pruebas

Durante la ejecución de Jest se presentó una advertencia
relacionada con el soporte experimental de VM Modules.

También se registró un error simulado de PostgreSQL,
generado intencionalmente por una prueba automatizada
para comprobar el manejo de errores internos.

Ninguno de estos mensajes provocó fallos en las pruebas.

### Validaciones pendientes

La interrupción real de la red del contenedor y la
transición de healthy a unhealthy, seguida de su
recuperación, fueron verificadas por Codex.

El desarrollador comprobó personalmente el estado
saludable de los contenedores y ejecutó las pruebas
automatizadas de fallo y recuperación, sin repetir
la interrupción real de la red.

### Conclusión de la validación

Las verificaciones realizadas permitieron comprobar
el funcionamiento del endpoint de monitoreo, la
conectividad con PostgreSQL y la integración con
Docker Compose.

Se obtuvieron 30 pruebas automatizadas exitosas,
distribuidas en 3 pruebas unitarias y 27 pruebas E2E,
sin pruebas fallidas.

Se acepta la implementación del Health Check después
de revisar las decisiones técnicas y comprobar su
funcionamiento en el entorno local.