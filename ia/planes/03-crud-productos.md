# HU-02 - CRUD de productos y documentación de la API

## Herramienta utilizada

Codex CLI (OpenAI)

## Objetivo

Implementar las operaciones de gestión del catálogo de
productos, garantizando la integridad de los datos,
las validaciones y el cumplimiento de los permisos
establecidos para cada rol.

Incorporar documentación interactiva de la API mediante
Swagger para facilitar las pruebas y la integración entre
el backend y el frontend.

## Estrategia de implementación

La implementación se realizó directamente a partir de
los criterios técnicos establecidos en los prompts,
reutilizando los componentes existentes del catálogo
y los mecanismos de autenticación y autorización.

- Reutilización de CatalogModule, CatalogController
  y CatalogService.
- Validación de datos mediante DTO y class-validator.
- Validación del formato y unicidad del UPC.
- Validación de relaciones entre categorías y subcategorías.
- Protección de las operaciones de escritura mediante roles.
- Gestión de los campos de auditoría desde el backend.
- Configuración de CORS mediante variables de entorno.
- Manejo controlado de excepciones.
- Documentación de los contratos de la API mediante Swagger.

## Archivos creados y modificados

| Archivo | Responsabilidad |
|---|---|
| catalog.controller.ts | Gestión de los endpoints del catálogo. |
| catalog.service.ts | Lógica de negocio y operaciones CRUD. |
| product-input.dto.ts | Validación y documentación de los datos de entrada. |
| configure-cors.ts | Configuración de los orígenes permitidos. |
| configure-swagger.ts | Configuración de Swagger y OpenAPI. |
| auth.controller.ts | Gestión y documentación del endpoint de autenticación. |
| login.dto.ts | Validación y documentación de las credenciales. |
| main.ts | Integración de las configuraciones CORS y Swagger. |
| auth.e2e-spec.ts | Pruebas de autenticación, permisos y CRUD. |
| package.json | Gestión de las dependencias del backend. |
| package-lock.json | Registro de las versiones de las dependencias. |
| README.md | Documentación de los contratos y uso de la API. |

## Documentación de la API con Swagger

Como mejora complementaria, se solicitó la incorporación
de Swagger mediante la integración oficial de NestJS.

La implementación contempla:

- Documentación interactiva disponible en `/docs`.
- Especificación OpenAPI disponible en `/docs-json`.
- Autenticación mediante Bearer Token.
- Organización de endpoints por etiquetas.
- Documentación de los DTO.
- Descripción de los principales códigos de respuesta HTTP.
- Habilitación exclusiva en el entorno de desarrollo.

Esta incorporación permite consultar los contratos de la API
y ejecutar solicitudes HTTP desde una interfaz interactiva,
sin modificar la lógica de negocio existente.

## Evaluación de las propuestas

### Propuestas aceptadas

- Reutilización de los módulos y servicios existentes.
- Separación de responsabilidades entre controladores
  y servicios.
- Validación de los datos mediante DTO.
- Manejo de conflictos de UPC mediante HTTP 409.
- Restricción de las operaciones de escritura al rol ADMIN.
- Configuración de CORS mediante orígenes autorizados.
- Incorporación de pruebas sobre los endpoints definitivos.
- Conservación de las filas originales del CSV al eliminar
  productos importados.
- Uso de la integración oficial de Swagger con NestJS.
- Separación de la configuración de Swagger en un archivo
  independiente.
- Habilitación de Swagger únicamente en desarrollo.

### Requerimientos modificados

| Requerimiento original | Implementación | Justificación |
|---|---|---|
| Eliminación mediante GET | Método DELETE | Respetar la semántica HTTP y evitar modificaciones mediante solicitudes de lectura. |
| Auditoría editable desde el cliente | Auditoría controlada por el backend | Identificar al usuario responsable de las operaciones. |
| Exposición de errores internos | Respuestas de error controladas | Evitar revelar información interna de la aplicación. |
| CORS desde cualquier origen | Orígenes configurables | Limitar los orígenes autorizados para las solicitudes desde navegadores. |

### Mejoras adicionales

| Mejora | Justificación |
|---|---|
| Swagger y OpenAPI | Facilitar la documentación, las pruebas y la integración de la API. |
| Autenticación Bearer en Swagger | Permitir la prueba de los endpoints protegidos. |
| Configuración independiente | Mantener separadas las responsabilidades del código. |
| Swagger disponible únicamente en desarrollo | Evitar la exposición innecesaria de documentación en producción. |

### Propuestas descartadas

No se registraron propuestas adicionales descartadas
durante estas interacciones.

## Resultados reportados por Codex

### Implementación del CRUD

- Compilación exitosa.
- Verificación de ESLint exitosa.
- 3 pruebas unitarias exitosas.
- 10 pruebas E2E exitosas.
- Verificación del CRUD contra PostgreSQL.
- Validación de permisos sobre los endpoints definitivos.
- Validación de conflictos de UPC.
- Verificación de los campos de auditoría.
- Conservación de los 109 productos originales del catálogo.

Las operaciones de verificación contra PostgreSQL se
realizaron dentro de una transacción revertida para
evitar modificaciones permanentes en los datos.

### Implementación de Swagger

- Compilación exitosa después de incorporar Swagger.
- Verificación de ESLint exitosa.
- 3 pruebas unitarias exitosas.
- 10 pruebas E2E exitosas.
- Verificación de disponibilidad de `/docs` y `/docs-json`
  en el entorno de desarrollo.
- Verificación de respuestas HTTP 404 en producción,
  pruebas y cuando NODE_ENV no está definido.
- Conservación de la lógica de negocio existente.

## Validación del desarrollador

Se realizaron verificaciones locales del backend para
comprobar el funcionamiento de las operaciones CRUD,
las validaciones de datos, los permisos por rol y la
documentación interactiva mediante Swagger.

### Validaciones técnicas

| Comando | Resultado |
|---|---|
| `npm run build` | Compilación exitosa. |
| `npm test -- --runInBand` | 3 pruebas unitarias exitosas. |
| `npm run test:e2e -- --runInBand` | 10 pruebas E2E exitosas. |
| `npm run start:dev` | Servidor ejecutado correctamente. |

### Validaciones del CRUD

| Prueba | Resultado |
|---|---|
| Listado de productos | Exitoso |
| Consulta individual de productos | Exitoso |
| Creación de productos | Exitoso |
| Actualización de productos | Exitoso |
| Eliminación de productos | Exitoso |
| Validación del UPC de 12 dígitos | Correcta |
| Conservación de ceros iniciales del UPC | Correcta |
| Validación de UPC duplicado | HTTP 409 |
| Validación de campos obligatorios | HTTP 400 |
| Validación de categoría y subcategoría | Correcta |
| Consulta de un producto inexistente | HTTP 404 |
| Registro de campos de auditoría | Correcto |

### Validaciones de autenticación y permisos

| Prueba | Resultado |
|---|---|
| Autenticación con rol ADMIN | Exitosa |
| Autenticación con rol MANAGER | Exitosa |
| Consulta de productos con ambos roles | Exitosa |
| Creación de productos con ADMIN | Exitosa |
| Edición de productos con ADMIN | Exitosa |
| Eliminación de productos con ADMIN | Exitosa |
| Intento de creación con MANAGER | HTTP 403 |
| Intento de edición con MANAGER | HTTP 403 |
| Intento de eliminación con MANAGER | HTTP 403 |
| Solicitud sin token de autenticación | HTTP 401 |
| Solicitud con token inválido | HTTP 401 |

### Validaciones de Swagger

| Prueba | Resultado |
|---|---|
| Acceso a `/docs` | Exitoso |
| Acceso a `/docs-json` | Exitoso |
| Visualización de los endpoints | Correcta |
| Organización de endpoints por etiquetas | Correcta |
| Documentación de los DTO | Correcta |
| Autenticación mediante Bearer Token | Exitosa |
| Ejecución de solicitudes desde Swagger | Exitosa |
| Visualización de códigos de respuesta HTTP | Correcta |

### Validaciones de integridad de datos

| Prueba | Resultado |
|---|---|
| Conexión con PostgreSQL | Exitosa |
| Persistencia de productos creados | Correcta |
| Persistencia de modificaciones | Correcta |
| Eliminación de registros de prueba | Correcta |
| Conservación de los 109 productos originales | Correcta |

### Conclusión de la validación

Las verificaciones realizadas permitieron comprobar el
funcionamiento de las operaciones CRUD, la integridad
de los datos y las restricciones correspondientes a
cada rol.

La incorporación de Swagger facilitó la ejecución de
pruebas y la revisión de los contratos de la API.

Se acepta la implementación generada por Codex después
de revisar las decisiones técnicas y comprobar el
funcionamiento de las funcionalidades implementadas.

## Limitaciones y pendientes

- Implementación de las interfaces del catálogo en Next.js.
- Integración del frontend con los endpoints de la API.
- Validación de CORS desde el navegador.
- Comprobación del flujo completo de gestión de productos
  mediante ambos roles.
- Verificación manual de los endpoints mediante Swagger.

## Conclusión

Se implementaron las operaciones CRUD del catálogo,
reutilizando los mecanismos de autenticación y autorización
existentes y priorizando la integridad de los datos,
la seguridad y la mantenibilidad del código.

Se incorporó Swagger como mejora complementaria para
facilitar la documentación, las pruebas y la integración
de los servicios del backend.

Las desviaciones respecto del enunciado se documentan
para justificar las decisiones técnicas durante
la evaluación.