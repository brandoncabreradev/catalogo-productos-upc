## Evaluación del desarrollador

### Propuestas aceptadas

- Uso de Server Components y Server Actions de Next.js.
- Centralización de las solicitudes HTTP.
- Almacenamiento del JWT mediante cookies HttpOnly.
- Conservación del secreto JWT exclusivamente en NestJS.
- Reutilización de componentes para los formularios.
- Validación de permisos tanto en el frontend como en el backend.
- Selección dependiente de categorías y subcategorías.
- Reutilización de las dependencias existentes.

### Propuestas modificadas

- Se reemplazó el almacenamiento del JWT en localStorage
  por cookies HttpOnly.
- Se centralizó la comunicación con NestJS desde el
  servidor de Next.js, evitando llamadas directas desde
  JavaScript del navegador.
- Se utilizaron fuentes del sistema para evitar depender
  de recursos externos durante la compilación.

### Justificación técnica

Las decisiones priorizan la seguridad de la sesión,
la mantenibilidad del código y la integración entre
el frontend y el backend, manteniendo una arquitectura
acorde con el alcance del proyecto.

### Propuestas descartadas

- Almacenamiento del JWT en localStorage.

Se descartó esta alternativa para reducir la exposición
del token al código JavaScript ejecutado en el navegador.

## Validación del desarrollador

Después de revisar la implementación generada por Codex,
realicé pruebas manuales desde el navegador para comprobar
el funcionamiento del frontend y su integración con el backend.

### Validaciones técnicas

| Comando | Resultado |
|---|---|
| `npm run build` | Compilación exitosa. |
| `npm run lint` | Sin errores ni advertencias. |
| `npm run dev -- --port 3001` | Servidor de desarrollo funcionando correctamente. |

### Validaciones de autenticación

| Prueba | Resultado |
|---|---|
| Inicio de sesión con credenciales válidas | Exitoso |
| Inicio de sesión con credenciales incorrectas | Error controlado |
| Acceso a rutas privadas sin sesión | Redirección al login |
| Cierre de sesión | Exitoso |

### Validaciones del rol ADMIN

| Prueba | Resultado |
|---|---|
| Listado de productos | Exitoso |
| Búsqueda de productos | Exitoso |
| Consulta del detalle de un producto | Exitoso |
| Creación de productos | Exitoso |
| Edición de productos | Exitoso |
| Eliminación de productos | Exitoso |
| Cancelación de eliminación | Exitoso |
| Validación de UPC duplicado | Error controlado |
| Validación de campos obligatorios | Exitoso |
| Selección dependiente de categorías y subcategorías | Exitoso |
| Visualización de campos de auditoría | Exitoso |

### Validaciones del rol MANAGER

| Prueba | Resultado |
|---|---|
| Inicio de sesión | Exitoso |
| Listado de productos | Exitoso |
| Consulta del detalle de productos | Exitoso |
| Ausencia de opciones de creación, edición y eliminación | Exitoso |
| Acceso directo a rutas administrativas | Acceso restringido |

### Validaciones de interfaz

| Prueba | Resultado |
|---|---|
| Visualización en escritorio | Correcta |
| Visualización en dispositivos móviles | Correcta |
| Mensajes de error | Correctos |
| Mensajes de confirmación | Correctos |
| Navegación entre pantallas | Correcta |

### Conclusión de la validación

Las pruebas realizadas permitieron comprobar la integración
entre Next.js, NestJS y PostgreSQL, así como el funcionamiento
de las operaciones del catálogo y las restricciones
correspondientes a cada rol.

Se acepta la implementación generada por Codex después de
revisar las decisiones técnicas y verificar las funcionalidades
implementadas.