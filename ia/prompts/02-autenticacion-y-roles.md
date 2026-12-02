# HU-03 y HU-04 - Autenticación y control de permisos

## Herramienta utilizada

Codex CLI (OpenAI)

## Fecha

1 de diciembre de 2026

## Contexto

Se completó la implementación de la HU-01, correspondiente
al modelo de datos y la carga inicial del CSV.

Se verificó localmente la compilación del backend, las
migraciones, las pruebas automatizadas y la idempotencia
de la carga inicial.

## Objetivo de la consulta

Implementar la autenticación de usuarios y el control de
acceso basado en roles, considerando los requerimientos
funcionales y las buenas prácticas de seguridad.

## Consideraciones técnicas

- Autenticación mediante JWT.
- Validación de contraseñas mediante bcrypt.
- Uso de Guards y decoradores para controlar permisos.
- Manejo del secreto JWT mediante variables de entorno.
- Expiración de los tokens de acceso.
- Separación de responsabilidades.
- Validación de datos y manejo de errores.

## Prompt utilizado

Ya validé localmente la implementación de la HU-01.
La compilación, las migraciones, las pruebas y la
reejecución de la carga inicial fueron exitosas.

Continuemos con la autenticación y el control de permisos
del backend correspondientes a la HU-03 y HU-04.

Quiero implementar la autenticación con JWT, Passport y
bcrypt, utilizando Guards y un decorador para controlar
los permisos según el rol del usuario.

Considero necesario utilizar POST para el login, mantener
el secreto JWT en el servidor, establecer una expiración
para los tokens y utilizar Authorization Bearer, debido a
los riesgos de seguridad de algunas instrucciones del
enunciado.

El administrador debe tener acceso completo al catálogo
y el manager únicamente permisos de lectura.

Revisa las historias de usuario del PDF, las dependencias
instaladas y la estructura actual del backend. Implementa
la solución manteniendo separadas las responsabilidades
y evitando código innecesario.

Revisa también la declaración de tipos de bcrypt
existente, ya que necesitaremos comparar las contraseñas
durante el login.

Incluye pruebas para credenciales válidas e inválidas,
tokens inválidos y permisos por rol. Documenta las
desviaciones del enunciado y su justificación.

Trabaja únicamente en el backend, sin modificar
innecesariamente la HU-01.

Verifica la compilación y las pruebas, y presenta un
resumen de los cambios realizados. No realices commits
automáticamente.

## Resultado de la consulta

Consultar el siguiente documento:

[Implementación de autenticación y roles](../planes/02-autenticacion-y-roles.md)