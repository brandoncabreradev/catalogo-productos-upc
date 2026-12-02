# Catálogo de Productos UPC

Aplicación para cargar el catálogo oficial desde un CSV, consultar productos y gestionarlos desde la web. ADMIN puede crear, editar y eliminar. MANAGER puede consultar el listado y el detalle. Las categorías y subcategorías se consultan para clasificar productos. La administración de usuarios y de clasificaciones queda fuera del alcance.

El backend usa NestJS y Prisma, el frontend usa Next.js y React y la base de datos es PostgreSQL 16. El proyecto utiliza TypeScript, Docker Compose, Jest y Swagger.

## Requisitos

- Git, Docker con Compose v2 o posterior y Node.js con npm.
- Entorno verificado para la entrega: Node.js **24.21.0**, npm **11.19.0**, Docker Compose **5.8.1** y PostgreSQL **16**.
- Para usar Node.js **22 LTS**, elige **22.13.0 o posterior dentro de la rama 22** en un sistema de 64 bits. Prisma 7.10.1 admite 22 desde 22.12.0, Next.js 16.4.6 requiere 20.9.0 o posterior y NestJS 11 requiere 20 o posterior. Una dependencia transitiva de ESLint eleva a 22.13.0 el mínimo del conjunto de herramientas en esa rama. La compatibilidad de Node 22 se infiere de los requisitos declarados en los paquetes y lockfiles. La ejecución se verificó con Node 24.
- Puertos locales predeterminados: 5432 para PostgreSQL, 3000 para la API, 3001 para el frontend y 8080 para Adminer opcional.

## Estructura

| Ruta | Contenido |
|---|---|
| `backend/` | API, esquema y migración Prisma, importador del CSV y pruebas Jest |
| `frontend/` | Interfaz Next.js con autenticación y gestión del catálogo |
| `data/productos.csv` | Archivo fuente original |
| `docker-compose.yml` | PostgreSQL, backend opcional y Adminer opcional |
| `.env.example` | Variables de entorno de referencia |
| [`ia/`](ia/README.md) | Registro de herramientas, prompts, planes y decisiones |

## 1. Configurar el entorno

Desde la raíz, en PowerShell:

```powershell
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

En Bash puedes copiar el archivo con `cp .env.example .env` y ejecutar el mismo comando de Node. Reemplaza el valor de `JWT_SECRET` en `.env` por el resultado generado. El valor de ejemplo es un marcador que el backend rechaza. Conserva `.env` localmente.

| Variable | Uso |
|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | Configuración de PostgreSQL en Compose. Valores de demostración: `productos_upc`, `prueba`, `prueba123` y `5432`. |
| `DATABASE_URL` | Conexión para Prisma y la API local. El ejemplo apunta a `localhost:5432`. Actualiza la URL si cambias los valores de PostgreSQL, incluido el puerto. |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Secreto exclusivo de la API de al menos 32 bytes y vigencia del JWT. La vigencia predeterminada es `1h`. |
| `CORS_ORIGINS` | Lista de orígenes permitidos separada por comas. El ejemplo permite `http://localhost:3001`. |
| `NODE_ENV` | Define `development` al iniciar la API local para habilitar Swagger. |
| `API_BASE_URL` | URL de la API para el servidor Next.js. Predeterminada: `http://localhost:3000`. Si cambia, configura la variable en `frontend/.env.local` o en el entorno de Next.js. |
| `BACKEND_PORT`, `DOCKER_DATABASE_URL` | Opcionales para la API en Docker. El primero cambia el puerto publicado. La URL predeterminada usa `db:5432`; puedes sobrescribirla con credenciales codificadas para URL cuando corresponda. |

## 2. Levantar PostgreSQL y cargar una base vacía

Desde la raíz:

```sh
docker compose up -d db
docker compose ps db
```

Espera a que el servicio figure como `healthy`. Opcionalmente comprueba la conexión con los valores de ejemplo:

```sh
docker compose exec -T db psql -U prueba -d productos_upc -c "SELECT 1"
```

Desde la raíz, prepara e inicializa el backend:

```sh
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

`db:seed` también regenera el cliente y compila el backend antes de importar. En una base vacía crea 5 categorías, 17 subcategorías, 109 productos y 2 usuarios. Por el mismo CSV, una segunda ejecución reporta cero inserciones. Conserva el volumen de PostgreSQL entre ejecuciones.

## 3. Arrancar backend y frontend

En la terminal de `backend/`, inicia la API con Swagger disponible. En PowerShell:

```powershell
$env:NODE_ENV = 'development'
npm run start:dev
```

En Bash, usa `NODE_ENV=development npm run start:dev`.

Desde la raíz, en otra terminal:

```sh
cd frontend
npm ci
npm run dev -- --port 3001
```

| Servicio | Dirección |
|---|---|
| Catálogo web | <http://localhost:3001> |
| API | <http://localhost:3000> |
| Swagger UI y OpenAPI JSON en desarrollo | <http://localhost:3000/docs> y <http://localhost:3000/docs-json> |
| Health Check público | <http://localhost:3000/health> |
| Adminer opcional | <http://localhost:8080> |

Para Adminer ejecuta `docker compose --profile tools up -d adminer` desde la raíz. Selecciona PostgreSQL, usa `db` como servidor y las credenciales de PostgreSQL del entorno.

## 4. Iniciar sesión y consultar la API

| Rol | Usuario | Contraseña de demostración |
|---|---|---|
| ADMIN | `admin@prueba.local` | `Admin123!` |
| MANAGER | `manager@prueba.local` | `Manager123!` |

Ejemplo en PowerShell:

```powershell
$api = 'http://localhost:3000'
$login = Invoke-RestMethod "$api/auth/login" -Method Post -ContentType 'application/json' -Body (@{
  username = 'manager@prueba.local'
  password = 'Manager123!'
} | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.accessToken)" }
Invoke-RestMethod "$api/products/paginated?page=1&pageSize=10&search=agua" -Headers $headers
Invoke-RestMethod "$api/categories/BEB/subcategories" -Headers $headers
```

En Swagger ejecuta `POST /auth/login` y pega solo el `accessToken` en **Authorize**.

| Método y ruta | Acceso |
|---|---|
| `POST /auth/login` | Público, con `username` y `password` en JSON |
| `GET /products`, `GET /products/paginated`, `GET /products/:id` | ADMIN y MANAGER |
| `GET /categories`, `GET /categories/:categoryCode/subcategories` | ADMIN y MANAGER |
| `POST /products`, `PUT /products/:id`, `DELETE /products/:id` | ADMIN |
| `GET /health` | Público |

En `POST` y `PUT` envía `upcCode`, `upcDescription`, `categoryCode` y `subCategoryCode` en JSON. Para `DELETE` basta la cabecera Bearer y el ID en la ruta. La API devuelve `401` si falta un token válido, `403` si el rol no permite la operación y `409` si el UPC ya está en uso.

## 5. Health Check y backend opcional en Docker

`GET /health` comprueba PostgreSQL con `SELECT 1`. Responde `200` con `{"api":"up","database":"up"}` y `503` con `{"api":"up","database":"down"}` si la consulta falla o vence el tiempo de espera. Esta comprobación mide conectividad y se usa como healthcheck del contenedor.

Con la base ya migrada y cargada desde el host, puedes ejecutar la API mediante Compose en lugar del proceso local:

```sh
docker compose up -d --build backend
docker compose ps db backend
curl -i http://localhost:3000/health
```

En Windows puedes usar `curl.exe`. Si el puerto 3000 está ocupado, configura `BACKEND_PORT=3002` en la raíz y ajusta la URL de la API en Next.js y en las consultas. La imagen corre en producción, donde Swagger está deshabilitado.

## 6. Pruebas, lint y compilación

Desde `backend/`, con las dependencias instaladas y el cliente Prisma generado:

```sh
npm test -- --runInBand
npm run test:e2e -- --runInBand
npx eslint src test
npm run build
```

Las unitarias de negocio y la suite HTTP sustituyen la persistencia mediante dobles. Las pruebas del CSV leen el archivo. Ninguna de estas suites requiere ni escribe en PostgreSQL.

Desde `frontend/`:

```sh
npm run lint
npm run build
```

## Supuestos y decisiones respecto del PDF

| Referencia | Implementación y justificación |
|---|---|
| §7, HU-03.1 y §9 · Login con GET y secreto del frontend | `POST /auth/login` con JSON mantiene las contraseñas fuera de URL, historiales y registros de acceso. La API administra el secreto de HS256 y valida cada solicitud. |
| §7 y HU-03.2 · Contraseña legible y errores de login diferenciados | PostgreSQL guarda hashes bcrypt y la API responde con el mismo `401` ante credenciales incorrectas o usuario inexistente. Se protege la contraseña almacenada y se reduce la enumeración de cuentas. |
| §7 y HU-03.4 · Sesión indefinida en localStorage | JWT con vencimiento configurable y cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción. La cookie conserva la sesión al recargar y restringe la lectura desde JavaScript. El logout elimina la cookie. |
| §7, HU-02.9 y §9 · Token en el cuerpo de las escrituras | Todas las operaciones protegidas usan `Authorization: Bearer`, con el token fuera del cuerpo del producto. |
| HU-03 · CORS abierto | La API usa orígenes explícitos. Las peticiones habituales del catálogo salen del servidor Next.js. |
| §9 · Borrado mediante GET | `DELETE /products/:id` y confirmación en la interfaz. Una consulta GET, un enlace o una precarga carecen de efectos de borrado. |
| §4 y HU-02.7 · Auditoría enviada por el formulario | La API asigna fechas UTC y autores desde el servidor, conserva el alta al editar y protege esos campos de cambios del cliente. Tras guardar, la interfaz vuelve al listado con confirmación y conserva el contexto de búsqueda y paginación. |
| HU-02.1 y .5 · Listado completo y prevalidación de UPC desde el navegador | `GET /products` conserva el listado completo. La interfaz pagina y busca en el servidor. El `409` y la restricción de unicidad evitan duplicados incluso cuando coinciden dos escrituras. |
| HU-02.10 · Respuesta con detalle técnico | El cliente recibe mensajes controlados y el diagnóstico técnico queda en los registros del servidor. |
| HU-01 · UPC numérico y carga literal | `VARCHAR(12)` con restricción de 12 dígitos y unicidad preserva los ceros iniciales. Las filas originales se conservan en `ImportRow` y solo se publican productos con datos válidos y clasificación inequívoca. |
| §10 · `.env` versionado | Se entrega `.env.example` con valores de demostración y se genera el secreto localmente. |

### Resultado de la carga inicial

Se conservan las **120 filas originales** en `ImportRow` con su texto, número de fila, estado y motivo cuando corresponde. El catálogo publica **109 productos**. Las 11 filas restantes corresponden a **1 duplicado exacto** y **10 pendientes**. Los IDs de las tablas siguientes son del CSV.

| Estado | IDs | Motivo |
|---|---|---|
| Duplicado | 2, segunda aparición | Registro exacto vinculado al producto de la primera aparición. |
| Pendiente | 9 y 101 | UPC `731135748917` compartido por registros distintos. Ambos requieren conciliación. |
| Pendiente | 103 | UPC de 11 dígitos. |
| Pendiente | 104 | UPC en notación científica. |
| Pendiente | 105 | UPC con letra `O`. |
| Pendiente | 111 | Descripción vacía. |
| Pendiente | 114 | Subcategoría ausente. |
| Pendiente | 115 | Fecha imposible, 30 de febrero. |
| Pendiente | 116 | Fecha de alta fuera del formato ISO UTC. |
| Pendiente | 117 | Fecha de modificación anterior al alta. |

| ID publicado | Normalización registrada |
|---|---|
| 107 | Se recortaron los espacios externos del UPC. |
| 108 | Se pasaron a mayúsculas los códigos de categoría y subcategoría. |
| 112 | Se cambió la categoría de `BEB` a `LAC` según la relación de `LAC-LEC`. |
| 113 | Se completó la categoría `LIM` a partir de `LIM-PAP`. |
| 118 | Se recuperó una coma sin escapar en la descripción. |

El ID 102 conserva el cero inicial de su UPC. El importador mantiene el archivo fuente y preserva el contenido original de las filas normalizadas y pendientes.
