# HU-02, HU-03 y HU-04 - Implementación del frontend

## Herramienta utilizada

Codex CLI (OpenAI)

## Fecha

1 de diciembre de 2026

## Contexto

Se completó la implementación del backend, incluyendo el
modelo de datos, la carga inicial del CSV, la autenticación
mediante JWT, el control de permisos basado en roles y
las operaciones CRUD del catálogo de productos.

Adicionalmente, se incorporó Swagger para documentar
los contratos de la API y facilitar su integración
con el frontend.

## Objetivo de la consulta

Implementar la interfaz de usuario del catálogo de productos
mediante Next.js, garantizando la integración con los
servicios del backend, la gestión de sesiones, las operaciones
CRUD y el cumplimiento de los permisos correspondientes
a cada rol.

## Consideraciones técnicas

- Uso de Next.js, React, TypeScript y Tailwind CSS.
- Componentes reutilizables.
- Separación de responsabilidades.
- Centralización de las solicitudes HTTP.
- Gestión de la sesión y protección de rutas.
- Manejo de errores y validaciones.
- Diseño responsive.
- Control de funcionalidades según el rol del usuario.
- Protección de información sensible.
- Evitar dependencias innecesarias y sobreingeniería.

## Prompt utilizado

Continuemos con la implementación del frontend utilizando
Next.js, React, TypeScript y Tailwind CSS.

El backend ya cuenta con autenticación JWT, control de
permisos y las operaciones CRUD del catálogo.

Revisa los criterios de aceptación del PDF, la estructura
actual del frontend y los contratos de la API documentados
en backend/README.md.

Necesito implementar:

- Pantalla de inicio de sesión.
- Gestión de la sesión y cierre de sesión.
- Protección de las rutas privadas.
- Listado y detalle de productos.
- Formularios de creación y edición de productos.
- Confirmación para eliminar productos.
- Selección de categorías y sus subcategorías correspondientes.
- Visualización de las funcionalidades según el rol ADMIN o MANAGER.

Mis consideraciones técnicas son:

- Utilizar componentes reutilizables y mantener separadas las responsabilidades.
- Centralizar las solicitudes HTTP hacia la API.
- Configurar la URL del backend mediante variables de entorno.
- Mantener los códigos UPC como texto.
- Manejar los estados de carga, errores y respuestas exitosas.
- Gestionar correctamente las respuestas HTTP 401, 403, 404 y 409.
- No exponer el secreto JWT al frontend.
- Evitar dependencias innecesarias y sobreingeniería.

Quiero una interfaz administrativa moderna, profesional,
responsive y sencilla, con una paleta de colores azul
oscuro, blanco y gris.

El administrador debe poder gestionar los productos y
el manager únicamente consultarlos. Los permisos del
frontend complementan los controles de seguridad
existentes en el backend, no los sustituyen.

Evalúa la estrategia de almacenamiento y manejo de la
sesión, documentando cualquier decisión que se aparte
del enunciado.

Prioriza todas las funcionalidades obligatorias antes
de agregar mejoras visuales adicionales.

Reutiliza el backend existente y evita modificar su
lógica de negocio innecesariamente.

Verifica la compilación del frontend y, cuando sea
posible, la integración con el backend.

Al finalizar, presenta un resumen de los archivos
creados, las decisiones técnicas, las pruebas realizadas
y las limitaciones pendientes.

No realices commits automáticamente.

## Resultado de la consulta

Consultar el siguiente documento:

[Implementación del frontend](../planes/04-frontend.md)