# HU-03 y HU-04 - Autenticación y control de permisos

## Herramienta utilizada

Codex CLI (OpenAI)

## Objetivo

Implementar la autenticación de usuarios y el control de acceso basado en roles, garantizando la protección de las funcionalidades del catálogo.

## Estrategia de implementación

La implementación se realizó directamente a partir de los criterios técnicos definidos en el prompt, sin solicitar un plan independiente previo.

- Autenticación mediante JWT con algoritmo HS256.
- Validación de contraseñas mediante bcrypt.
- Uso de Passport para validar los tokens.
- Implementación de Guards para autenticación y autorización.
- Uso de decoradores para definir los permisos de acceso.
- Configuración del secreto y expiración mediante variables de entorno.

## Estructura implementada

| Componente | Responsabilidad |
|---|---|
| AuthModule | Organización de los componentes de autenticación. |
| AuthController | Gestión de las solicitudes de autenticación. |
| AuthService | Validación de credenciales y generación de tokens. |
| JwtStrategy | Validación de tokens JWT. |
| JwtAuthGuard | Protección de rutas mediante autenticación. |
| RolesGuard | Verificación de permisos según el rol. |
| Decorador Roles | Definición de los roles permitidos. |
| LoginDto | Validación de los datos de autenticación. |
| CatalogModule | Organización de las funcionalidades del catálogo. |
| CatalogController | Gestión de las solicitudes del catálogo. |
| CatalogService | Lógica de negocio y consultas de productos. |

## Evaluación de las propuestas

### Propuestas aceptadas

- Centralización de la autenticación mediante Guards.
- Separación de responsabilidades entre controladores y servicios.
- Reutilización de las dependencias existentes.
- Protección de las consultas del catálogo.
- Incorporación de pruebas de autenticación y autorización.

### Requerimientos modificados

| Requerimiento original | Implementación | Justificación |
|---|---|---|
| Login mediante GET | Login mediante POST | Evitar la exposición de credenciales en la URL. |
| Secreto JWT enviado por el cliente | Secreto administrado por el backend | Evitar la generación de tokens fraudulentos. |
| Token sin expiración | Expiración configurable | Limitar el tiempo de utilización de un token comprometido. |
| Token enviado en el body | Authorization Bearer | Utilizar un mecanismo estándar de autenticación HTTP. |
| Mensajes específicos de credenciales inválidas | Mensaje genérico con código 401 | Evitar la enumeración de usuarios. |
| Contraseñas legibles | Hash mediante bcrypt | Proteger las credenciales almacenadas. |

### Propuestas descartadas

No se registraron propuestas adicionales descartadas durante esta interacción.

## Resultados reportados por Codex

- Compilación exitosa.
- Verificación de ESLint exitosa.
- 3 pruebas unitarias exitosas.
- 6 pruebas E2E exitosas.
- Autenticación de las dos cuentas de prueba.
- Consulta de los 109 productos mediante ambos roles.

## Validación del desarrollador

Se ejecutaron nuevamente las pruebas automatizadas desde el entorno local para verificar los resultados proporcionados por Codex y comprobar que la implementación no afectara las funcionalidades existentes.

### Comandos ejecutados

| Comando | Resultado |
|---|---|
| `npm test -- --runInBand` | 3 pruebas exitosas |
| `npm run test:e2e -- --runInBand` | 6 pruebas exitosas |

### Pruebas unitarias

| Validación | Resultado |
|---|---|
| Conservación de las 120 filas originales del CSV | Exitoso |
| Procesamiento de descripciones multilínea y delimitadores CRLF | Exitoso |
| Corrección de inconsistencias interpretables | Exitoso |

### Pruebas de integración E2E

| Validación | Resultado |
|---|---|
| Generación de tokens HS256 con el rol correcto y expiración de 15 minutos en el entorno de pruebas | Exitoso |
| Respuesta genérica ante credenciales incorrectas | Exitoso |
| Validación de campos obligatorios y longitud de contraseñas | Exitoso |
| Rechazo de tokens inválidos, vencidos e incompletos | Exitoso |
| Consulta del catálogo para ambos roles y respuesta 404 para productos inexistentes | Exitoso |
| Restricción de operaciones de escritura según el rol | Exitoso |

### Resumen de las pruebas

| Tipo de prueba | Ejecutadas | Exitosas | Fallidas |
|---|---:|---:|---:|
| Unitarias | 3 | 3 | 0 |
| E2E | 6 | 6 | 0 |
| **Total** | **9** | **9** | **0** |

### Observaciones

Durante la ejecución de las pruebas E2E se presentó una advertencia relacionada con el uso experimental de VM Modules en Node.js, sin afectar los resultados obtenidos.

Los permisos de escritura fueron comprobados mediante rutas de prueba. La validación sobre los endpoints definitivos se realizará durante la implementación de la HU-02.

## Limitaciones y pendientes

- Implementación de las pantallas de login y logout.
- Integración de la autenticación con el frontend.
- Aplicación y validación de permisos sobre los endpoints reales de creación, edición y eliminación de productos.
- Verificación de la configuración CORS durante la integración.
- Verificación local del arranque del backend con la configuración definitiva del secreto JWT.

## Conclusión

Se implementaron los mecanismos de autenticación y autorización del backend, priorizando la seguridad, la separación de responsabilidades y la mantenibilidad del código.

Mediante la ejecución local de las pruebas automatizadas se verificó el comportamiento esperado de la autenticación y los permisos por rol, así como la conservación de las funcionalidades existentes de procesamiento del CSV.

Las desviaciones respecto del enunciado se documentan para justificar las decisiones técnicas durante la evaluación.