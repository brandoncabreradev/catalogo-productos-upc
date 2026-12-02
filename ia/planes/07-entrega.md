# 07 · Auditoría y preparación de la entrega

La auditoría contrastó las 11 páginas del PDF con el repositorio y verificó los conteos del CSV en PostgreSQL mediante consultas de solo lectura.

## Decisiones indicadas en la solicitud de entrega

- Conservar bcrypt, secreto gestionado por el servidor, expiración, cookie HttpOnly, Bearer, auditoría de servidor, DELETE y errores controlados. Las diferencias frente al PDF y la conciliación del CSV quedaron en el [README principal](../../README.md).
- Devolver al usuario al listado tras crear o editar, reutilizando los parámetros de búsqueda y paginación y el aviso visual del listado.
- Añadir unitarias de DTO, servicio de productos y autenticación con dobles. Conservar las suites existentes y los datos de PostgreSQL.
- Mantener las versiones de dependencias. Documentar Node 22 según los requisitos de los paquetes y distinguirlo de la versión ejecutada.

## Validación ejecutada por Codex

Con Node.js 24.21.0 se generó el cliente Prisma, compilaron NestJS y Next.js y pasaron los dos linters. Jest reportó 20 de 20 pruebas unitarias en cuatro suites y 27 de 27 pruebas HTTP en una suite. Las pruebas de servicios usan dobles y no se ejecutaron migraciones ni seed durante esta fase.

La revisión de los requisitos `engines.node` de los lockfiles para Windows x64 admite Node 22.13.0. Quedaron pendientes una instalación limpia con Node 22 y una prueba de creación y edición en navegador contra una base aislada.
