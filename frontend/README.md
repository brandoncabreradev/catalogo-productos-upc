# Frontend del catálogo UPC

## Desarrollo local

1. Inicia PostgreSQL y el backend según el [README de la API](../backend/README.md). Aplica la migración y ejecuta la carga inicial para disponer de las cuentas de prueba.
2. Desde `frontend/`, ejecuta `npm ci` y `npm run dev -- --port 3001`.
3. Abre `http://localhost:3001`. El backend debe estar disponible en `http://localhost:3000`.

`API_BASE_URL` permite cambiar esa URL. Configúrala en `frontend/.env.local` o en el entorno del proceso de Next.js. Es una variable del servidor.

```dotenv
API_BASE_URL=http://localhost:3000
```

`npm run build` verifica la compilación y `npm run lint` ejecuta ESLint.

## Sesión y permisos

El navegador envía el formulario a Next.js. Una Server Action llama a `POST /auth/login` y guarda el JWT en una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción, con vencimiento alineado al token. El cierre de sesión borra la cookie. Cada consulta privada y acción de escritura verifica la sesión y llama a NestJS con `Authorization: Bearer`. Las llamadas salen del servidor de Next.js, por lo que este flujo funciona sin habilitar CORS para el navegador.

El frontend usa las declaraciones de rol y expiración del token para navegación y presentación. NestJS verifica su firma y aplica la autorización en cada solicitud. Las escrituras se limitan al administrador. Si el backend devuelve `401`, se solicita iniciar sesión de nuevo. El `403` muestra acceso restringido, el `404` comunica que el producto ya no está disponible y el `409` se muestra en el formulario sin descartar los cambios.

## Listado de productos

El Server Component de `/productos` solicita una página a `GET /products/paginated`. La búsqueda se ejecuta sobre todo el catálogo por UPC, descripción y códigos de clasificación. Por ejemplo, `/productos?buscar=agua&pagina=2&tamano=25` muestra la segunda página de coincidencias con 25 productos por página.

El tamaño predeterminado es 10 y se puede cambiar a 25 o 50. Al buscar, limpiar el filtro o aplicar otro tamaño, la navegación vuelve a la primera página. El detalle conserva la URL del listado. Tras eliminar el último producto de una página, el listado vuelve a la última página disponible con el mismo filtro y tamaño.

Al crear o editar un producto, el formulario vuelve al listado con un aviso de confirmación. Se conservan el filtro, la página y el tamaño. Si cambia el número de resultados, el listado ajusta la página al rango disponible.

La columna Acciones muestra un icono de consulta para ambos roles. El administrador también puede editar y abrir el diálogo de confirmación de eliminación desde la fila. La tabla conserva el desplazamiento horizontal en pantallas pequeñas.

## Desviaciones del enunciado

- La tabla presenta todo el catálogo mediante páginas, según la mejora solicitada para el criterio HU-02.1 del PDF.
- La cookie reemplaza a `localStorage` para evitar que el token esté accesible a JavaScript del navegador. El secreto JWT pertenece únicamente al backend.
- Los formularios envían los cuatro campos editables. NestJS determina la auditoría y es la fuente de verdad para detectar UPC duplicados.
- La edición usa `PUT` y la eliminación usa `DELETE` con confirmación previa.
- Las categorías y sus subcategorías se consultan al abrir el formulario. El selector solo muestra las subcategorías correspondientes y se limpia al cambiar de categoría.
