# 05 · Decisiones de paginación y navegación

- Se conservó el arreglo completo de `GET /products` por la sección 9 del PDF y se añadió `GET /products/paginated` para la tabla web.
- Se usaron iconos SVG para las acciones de fila y se reutilizaron el diálogo y la Server Action de eliminación.
- El registro original en el commit `3deaeae` reporta comprobaciones de ambos roles, parámetros, límites de página y comunicación entre Next.js, NestJS y PostgreSQL. En la auditoría posterior se observaron 109 productos accesibles para ambos roles y, para `search=agua`, 12 coincidencias y una primera página de 10 elementos.

El historial disponible documenta las opciones incorporadas. No hay evidencia de alternativas descartadas para esta fase.
