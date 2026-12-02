# Prueba Técnica – Catálogo de Productos UPC

Las instrucciones completas están en **`PruebaTecnica_Productos_UPC.pdf`**.

## Contenido del paquete

| Archivo | Descripción |
|---|---|
| `PruebaTecnica_Productos_UPC.pdf` | Instrucciones, historias de usuario y criterios de evaluación |
| `data/productos.csv` | Datos para la carga inicial |
| `docker-compose.yml` | PostgreSQL 16 y perfiles opcionales para NestJS y Adminer |
| `.env.example` | Variables de entorno de referencia |

## Levantar PostgreSQL

```bash
cp .env.example .env
docker compose up -d
docker compose ps          # el servicio "db" debe aparecer como (healthy)
```

Probar la conexión:

```bash
docker exec -it prueba-upc-db psql -U prueba -d productos_upc -c "select 1"
```

Cadena de conexión: `postgresql://prueba:prueba123@localhost:5432/productos_upc`

Dentro del contenedor, el CSV está disponible en `/data/productos.csv` (solo lectura).

## Ejecutar NestJS

Para ejecutar la API localmente, configura `DATABASE_URL` y un `JWT_SECRET` de al menos 32 bytes en el `.env` de la raíz. Completa la carga inicial y ejecuta `npm run start:dev` desde `backend/`.

Para ejecutar la API en Docker, usa `docker compose up -d --build backend`. Compose activa el perfil del servicio solicitado y espera a que PostgreSQL esté saludable. Si ya ejecutas NestJS localmente en el puerto 3000, puedes usar `BACKEND_PORT=3002` en el `.env` para publicar el contenedor en ese puerto. Consulta el [README del backend](backend/README.md#monitoreo-de-salud-hu-e2) para ver el contrato y la comprobación de recuperación.

## Carga inicial del catálogo

Con PostgreSQL activo y `DATABASE_URL` en el `.env` de la raíz, ejecuta estos comandos desde la raíz del repositorio. La implementación se verificó con Node.js 24.21.0.

```bash
cd backend
npm ci
npx prisma migrate deploy
npm run db:seed
```

El comando genera el cliente Prisma, compila el backend y carga `data/productos.csv` en una transacción. En una base vacía crea 5 categorías, 17 subcategorías, 109 productos y 2 usuarios. Guarda las 120 filas de origen en `ImportRow`, con 109 importadas, 1 duplicada y 10 pendientes. Una segunda ejecución con el mismo archivo reporta cero inserciones.

### Supuestos y decisiones

- La carga conserva el texto original de cada fila, con sus comillas y delimitadores. El catálogo contiene productos con un UPC de 12 dígitos y una clasificación inequívoca.
- Los UPC en conflicto o inválidos y los datos faltantes o ambiguos quedan pendientes con su motivo. Una nueva versión del archivo conserva su propia trazabilidad y deja intactos los productos existentes.
- Las cuentas iniciales `admin@prueba.local` y `manager@prueba.local` usan los hashes bcrypt de las credenciales de prueba del enunciado. La carga conserva las cuentas existentes.

Para validar el backend desde `backend/`, ejecuta `npm test -- --runInBand` y `npm run test:e2e -- --runInBand` después de generar el cliente.

## Listado del catálogo

El catálogo web muestra 10 productos por página de forma predeterminada y permite buscar en todos los registros. La API conserva el listado completo en `GET /products` según el PDF y expone `GET /products/paginated` para la tabla. Consulta el [contrato de la API](backend/README.md#listado-paginado) y el [README del frontend](frontend/README.md#listado-de-productos).

### Opcional: Adminer (cliente web)

```bash
docker compose --profile tools up -d
```

Abre http://localhost:8080. Usa el sistema PostgreSQL, el servidor `db`, el usuario `prueba`, la contraseña `prueba123` y la base `productos_upc`.

### Reiniciar desde cero

```bash
docker compose down -v     # elimina el contenedor y los datos
```

> Puedes copiar este `docker-compose.yml` a tu repositorio y extenderlo.
