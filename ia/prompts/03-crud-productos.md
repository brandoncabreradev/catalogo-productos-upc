# HU-02 - CRUD de productos y documentación de la API

## Herramienta utilizada

Codex CLI (OpenAI)

## Fecha

1 de diciembre de 2026

## Contexto

Se completó el modelo de datos, la carga inicial del CSV
y la implementación de los mecanismos de autenticación
y autorización del backend.

## Objetivo de la consulta

Completar las operaciones CRUD del catálogo de productos,
garantizando la integridad de los datos, las validaciones
y el cumplimiento de los permisos establecidos.

Adicionalmente, incorporar documentación de la API mediante
Swagger para facilitar las pruebas, la integración con el
frontend y la evaluación técnica.

## Prompt 01 - Implementación del CRUD

Continuemos con la implementación de la HU-02,
correspondiente al CRUD de productos.

Revisa los criterios de aceptación del PDF y reutiliza
el módulo del catálogo, los guards y los decoradores
implementados anteriormente.

Mis consideraciones técnicas para esta implementación son:

- Utilizar DTO y class-validator para validar los datos de entrada.
- Validar que el UPC contenga exactamente 12 dígitos y conservarlo como texto.
- Controlar los códigos UPC duplicados.
- Validar que la subcategoría pertenezca a la categoría seleccionada.
- Utilizar los métodos HTTP correspondientes para cada operación, incluyendo DELETE para eliminar productos.
- Permitir únicamente al administrador realizar operaciones de escritura.
- Mantener los campos de auditoría bajo control del backend, utilizando el usuario autenticado.
- Manejar adecuadamente las excepciones y los códigos de respuesta HTTP.
- Evitar exponer detalles internos de errores inesperados.

Mantén separadas las responsabilidades entre controladores
y servicios, reutilizando el código existente y evitando
sobreingeniería.

Configura CORS mediante variables de entorno para permitir
posteriormente la integración con Next.js.

Incluye pruebas para las operaciones CRUD, las validaciones
de datos y las restricciones del rol MANAGER sobre los
endpoints definitivos.

Documenta los contratos de los endpoints y las desviaciones
respecto del enunciado, incluyendo su justificación técnica.

Trabaja únicamente en el backend y evita modificar
innecesariamente las funcionalidades existentes.

Verifica la compilación y las pruebas automatizadas.
Al finalizar, presenta un resumen de los cambios realizados,
los resultados obtenidos y las limitaciones pendientes.

No realices commits automáticamente.

## Prompt 02 - Documentación de la API con Swagger

Quiero incorporar Swagger para documentar los endpoints
de la API y facilitar las pruebas durante la evaluación técnica.

Utiliza @nestjs/swagger y configura la documentación en /docs.

Incluye autenticación Bearer, documentación de los DTO,
organización de los endpoints mediante etiquetas y los
principales códigos de respuesta HTTP.

Habilita Swagger únicamente en entornos de desarrollo.
Mantén una configuración sencilla y evita modificar la
lógica de negocio existente.

Verifica que la compilación y las pruebas sigan funcionando
correctamente. No realices commits automáticamente.

## Resultado de las consultas

Consultar el siguiente documento:

[Implementación CRUD y documentación de la API](../planes/03-crud-productos.md)