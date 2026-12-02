# HU-02 - CRUD de productos

## Herramienta utilizada

Codex CLI (OpenAI)

## Objetivo

Implementar las operaciones de gestión del catálogo de
productos, garantizando la integridad de los datos,
las validaciones y el cumplimiento de los permisos
establecidos para cada rol.

## Estrategia de implementación

La implementación se realizó directamente a partir de
los criterios técnicos establecidos en el prompt,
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

## Archivos creados y modificados

| Archivo | Responsabilidad |
|---|---|
| catalog.controller.ts | Gestión de los endpoints del catálogo. |
| catalog.service.ts | Lógica de negocio y operaciones CRUD. |
| product-input.dto.ts | Validación de los datos de entrada. |
| configure-cors.ts | Configuración de los orígenes permitidos. |
| main.ts | Integración de la configuración CORS. |
| auth.e2e-spec.ts | Pruebas de autenticación, permisos y CRUD. |
| README.md | Documentación de los contratos de la API. |

## Evaluación de las propuestas

### Propuestas aceptadas

- Reutilización de los módulos y servicios existentes.
- Separación de responsabilidades entre controladores
  y servicios.
- Validación de los datos mediante DTO.
- Manejo de conflictos de UPC mediante HTTP 409.
- Restricción de las operaciones de escritura al
  rol ADMIN.
- Configuración de CORS mediante orígenes autorizados.
- Incorporación de pruebas sobre los endpoints definitivos.
- Conservación de las filas originales del CSV al eliminar
  productos importados.

### Requerimientos modificados

| Requerimiento original | Implementación | Justificación |
|---|---|---|
| Eliminación mediante GET | Método DELETE | Respetar la semántica de los métodos HTTP y evitar modificaciones mediante solicitudes de lectura. |
| Auditoría editable desde el cliente | Auditoría controlada por el backend | Garantizar la identificación del usuario responsable de las operaciones. |
| Exposición de errores internos | Respuestas de error controladas | Evitar revelar información interna de la aplicación. |
| CORS desde cualquier origen | Orígenes configurables | Limitar los orígenes autorizados para las solicitudes desde navegadores. |

### Propuestas descartadas

No se registraron propuestas adicionales descartadas
durante esta interacción.

## Resultados reportados por Codex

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

## Validación del desarrollador

Pendiente de ejecutar las verificaciones locales.

## Limitaciones y pendientes

- Implementación de las interfaces del catálogo en Next.js.
- Integración del frontend con los endpoints de la API.
- Validación de CORS desde el navegador.
- Comprobación del flujo completo de gestión de productos
  mediante ambos roles.

## Conclusión

Se implementaron las operaciones CRUD del catálogo,
reutilizando los mecanismos de autenticación y autorización
existentes y priorizando la integridad de los datos,
la seguridad y la mantenibilidad del código.

Las desviaciones respecto del enunciado se documentan
para justificar las decisiones técnicas durante
la evaluación.