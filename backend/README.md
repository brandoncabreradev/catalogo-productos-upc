<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Autenticación y permisos del catálogo

Con PostgreSQL y la carga inicial listos, configura `JWT_SECRET` en el entorno del backend o en el `.env` de la raíz. Debe ser un secreto aleatorio de al menos 32 bytes. El valor de ejemplo del repositorio es un marcador y el backend lo rechaza. Puedes generar uno con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. `JWT_EXPIRES_IN` admite segundos o sufijos `s`, `m`, `h` y `d`. Su valor predeterminado es `1h`.

Envía `POST /auth/login` con `Content-Type: application/json` y un cuerpo como `{"username":"manager@prueba.local","password":"Manager123!"}`. La respuesta es `200 OK` con `{ "accessToken": "..." }`. Envía el token con `Authorization: Bearer <accessToken>` en todas las operaciones protegidas.

Los guards se aplican desde el backend. `@Roles` declara qué roles pueden acceder a una ruta. El manager solo puede acceder mediante `GET` o `HEAD`. Un token ausente, inválido o vencido produce `401`. Un usuario autenticado sin permiso recibe `403`.

## Contrato del catálogo

| Método y ruta | Roles | Respuesta de éxito |
| --- | --- | --- |
| `GET /products` | `ADMIN`, `MANAGER` | `200` con el arreglo completo de productos ordenado por ID |
| `GET /products/paginated` | `ADMIN`, `MANAGER` | `200` con una página de productos y sus metadatos |
| `GET /products/:id` | `ADMIN`, `MANAGER` | `200` con el producto |
| `POST /products` | `ADMIN` | `201` con el producto creado |
| `PUT /products/:id` | `ADMIN` | `200` con el producto actualizado |
| `DELETE /products/:id` | `ADMIN` | `204` sin cuerpo |
| `GET /categories` | `ADMIN`, `MANAGER` | `200` con una lista de objetos `{code, name}`. El nombre puede ser nulo. |
| `GET /categories/:categoryCode/subcategories` | `ADMIN`, `MANAGER` | `200` con una lista de objetos `{code, categoryCode}` |

`POST` y `PUT` requieren los cuatro campos del siguiente cuerpo JSON. `PUT` reemplaza todos los campos editables. El UPC debe ser una cadena de 12 dígitos ASCII y conserva sus ceros iniciales.

```json
{
  "upcCode": "000000000123",
  "upcDescription": "Agua mineral",
  "categoryCode": "BEB",
  "subCategoryCode": "BEB-AGU"
}
```

Las respuestas de producto incluyen esos campos más `id`, `dateAdded`, `updatedDate`, `addedBy` y `modifiedBy`. Las fechas se devuelven en UTC, por ejemplo `2026-01-15T14:30:00Z`. La edición conserva la fecha y el autor del alta. La eliminación es física. Si el producto vino del CSV, PostgreSQL conserva su fila de origen en `ImportRow` y deja su referencia al producto en nulo.

| Código | Cuándo se devuelve |
| --- | --- |
| `400` | Cuerpo inválido, campos adicionales o subcategoría que no pertenece a la categoría indicada |
| `401` / `403` | Autenticación inválida o rol sin permiso, respectivamente |
| `404` | Producto o categoría inexistente en una ruta de detalle, edición, eliminación o consulta de subcategorías |
| `409` | Otro producto ya utiliza el UPC. PostgreSQL aplica la unicidad incluso si coinciden dos escrituras. |
| `500` | Error inesperado, con un mensaje genérico |

### Listado paginado

Ejemplo de consulta `GET /products/paginated?page=2&pageSize=25&search=agua`.

| Parámetro opcional | Validación | Predeterminado |
| --- | --- | --- |
| `page` | Entero entre 1 y 2147483647 | 1 |
| `pageSize` | Entero entre 1 y 50 | 10 |
| `search` | Hasta 120 caracteres tras recortar espacios. Busca un fragmento literal en el UPC, la descripción o los códigos de categoría y subcategoría, sin distinguir mayúsculas. | Sin filtro |

La respuesta contiene `items` (arreglo de productos), `total` (coincidencias en todo el catálogo), `page` (página efectiva), `pageSize` y `totalPages`. Una página superior a la última se ajusta a la última disponible. Si no hay coincidencias, `items` es vacío, `page` es 1 y `total` y `totalPages` son 0. Los parámetros inválidos, repetidos o desconocidos producen `400`.

Prisma ejecuta `count` y, si hay coincidencias, aplica `skip` y `take` con orden ascendente por ID. Ambas operaciones comparten una instantánea mediante una transacción de lectura repetible. Las escrituras entre solicitudes pueden desplazar registros entre páginas.

La sección 9 del PDF pide el listado completo en `GET /products`. La tabla web puede recorrer todo el catálogo mediante la ruta paginada. Para los UPC duplicados del criterio HU-02.5, el formulario sigue usando la validación del backend y la restricción de unicidad de PostgreSQL.

## Monitoreo de salud HU-E2

`GET /health` es público. Comprueba la conexión real de la API con PostgreSQL mediante `SELECT 1` en Prisma, con un límite de respuesta de 2 segundos. Ambos estados se documentan en Swagger.

| HTTP | Respuesta JSON | Condición |
| --- | --- | --- |
| `200` | `{"api":"up","database":"up"}` | La API responde y PostgreSQL ejecuta la consulta. |
| `503` | `{"api":"up","database":"down"}` | La conexión o consulta falla, o supera el límite de tiempo. |

El cuerpo contiene únicamente los dos estados. Si la API está caída, el cliente recibe un error de conexión o un timeout. La comprobación mide conectividad y ejecutabilidad de la consulta, independientemente del estado de las migraciones y de la carga inicial.

### Ejecución local

Desde la raíz, configura `DATABASE_URL` con el puerto publicado de PostgreSQL y un `JWT_SECRET` de al menos 32 bytes en `.env`. Sigue el [README principal](../README.md#carga-inicial-del-catálogo) para instalar dependencias, migrar y cargar el catálogo. Luego ejecuta `npm run start:dev` desde `backend/` y consulta `http://localhost:3000/health`.

### Ejecución con Docker Compose

Con el mismo `JWT_SECRET` configurado en `.env`, ejecuta desde la raíz.

```sh
docker compose up -d --build backend
docker compose ps backend db
curl -i http://localhost:3000/health
```

`docker compose up -d` inicia PostgreSQL por defecto. Al solicitar el servicio `backend`, Compose activa su perfil y lo conecta a `db:5432` mediante la red interna. La URL usa los valores `POSTGRES_USER`, `POSTGRES_PASSWORD` y `POSTGRES_DB`. Si contienen caracteres especiales para una URL, define `DOCKER_DATABASE_URL` en `.env` con las credenciales codificadas y el host `db:5432`. `BACKEND_PORT` cambia el puerto publicado en el host. La imagen recibe el secreto al iniciar el contenedor.

El contenedor de la API comprueba `GET /health` cada 5 segundos y requiere HTTP `200`. PostgreSQL conserva su comprobación `pg_isready`. Las migraciones y la carga inicial se ejecutan desde el host como se indica en el README principal, usando el puerto publicado de PostgreSQL.

Para probar una caída en un entorno local donde puedas interrumpir temporalmente PostgreSQL, ejecuta `docker compose stop db`. Comprueba el `503` y espera a que `docker compose ps backend` muestre `unhealthy`. Después ejecuta `docker compose start db` y confirma que la API vuelve a responder `200` y que Docker vuelve a mostrar `healthy`. Detener y reiniciar el servicio conserva el volumen `pgdata`.

Ejecuta `npm test -- --runInBand` y `npm run test:e2e -- --runInBand` tras generar Prisma para comprobar también el acceso público, las respuestas ante fallo y el límite de tiempo.

## Swagger

Con `NODE_ENV=development`, inicia el backend y abre `http://localhost:3000/docs`. La especificación JSON está en `/docs-json`. Para probar las rutas protegidas, ejecuta `POST /auth/login`, copia el `accessToken` y pégalo en **Authorize**. Swagger añade el prefijo `Bearer`.

En PowerShell puedes iniciar el backend desde `backend/` con estos comandos.

```powershell
$env:NODE_ENV = 'development'
npm run start:dev
```

Swagger queda deshabilitado en producción y cuando `NODE_ENV` no está definida.

## CORS

Define `CORS_ORIGINS` en el entorno del backend o en el `.env` de la raíz. Usa orígenes exactos separados por comas, sin rutas ni barras finales. Por ejemplo, `CORS_ORIGINS=http://localhost:3001,https://catalogo.example`. La API permite `Authorization` y `Content-Type` para esos orígenes. Una variable ausente o vacía deja CORS desactivado.

### Desviaciones del enunciado

| Decisión del backend | Justificación |
| --- | --- |
| Login por `POST` con credenciales en JSON | Mantiene las contraseñas fuera de las URL, historiales y registros de acceso que guardan la ruta completa. |
| HS256 con secreto privado del servidor | El cliente recibe el token firmado. El secreto queda bajo control de la API y el encabezado `X-Jwt-Secret` carece de efecto. |
| Tokens con una expiración configurable | Limita el tiempo durante el cual se puede usar un token comprometido. El rol se fija al emitir el token y el cliente descarta el token al cerrar sesión. |
| `Authorization: Bearer` para peticiones protegidas | Unifica el transporte del token y permite validarlo mediante Passport con independencia del cuerpo. |
| Un mismo `401` para un usuario inexistente y una contraseña incorrecta | Evita revelar qué nombres de usuario están registrados. bcrypt compara la contraseña con el hash almacenado. |
| Eliminación mediante `DELETE /products/:id` | Mantiene las consultas GET libres de efectos y evita que un enlace o una precarga elimine un producto. |
| Auditoría asignada por el servidor | Impide que el cliente suplante al autor o suministre fechas de alta y modificación. |
| Validación del UPC mediante `409` en la API | La interfaz podrá mostrar el conflicto sin descargar todo el catálogo para detectar duplicados. |
| Mensaje genérico en errores inesperados | Mantiene consultas, trazas y otros detalles internos fuera de la respuesta HTTP. |
| CORS con lista explícita de orígenes | Permite la integración con Next.js sin habilitar el acceso desde cualquier origen. El almacenamiento de la sesión pertenece al frontend. |

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
