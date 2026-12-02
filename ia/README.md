# Registro de uso de inteligencia artificial

**Proyecto:** Catálogo de Productos UPC  
**Desarrollador:** Brandon Cabrera

## 1. Objetivo

Documentar de manera ordenada y transparente el uso de herramientas de inteligencia artificial durante el proceso de desarrollo de la prueba técnica Catálogo de Productos UPC.

## 2. Herramientas utilizadas

| Herramienta | Propósito |
|---|---|
| ChatGPT | Herramienta de apoyo y consulta técnica para contrastar la interpretación de los requerimientos, evaluar alternativas y reforzar buenas prácticas de desarrollo. |
| Cursor | Entorno de desarrollo con asistencia de inteligencia artificial para apoyar la implementación de funcionalidades, generación de código, identificación de errores, refactorización y revisión de código, siguiendo las decisiones técnicas establecidas por el desarrollador. |

## 3. Metodología de trabajo

El uso de agentes de inteligencia artificial tiene como objetivo complementar y agilizar el proceso de desarrollo, manteniendo el criterio técnico y la toma de decisiones bajo la responsabilidad del propio desarrollador.

### 3.1. Proceso de trabajo

1. **Análisis:** lectura e interpretación de los requerimientos proporcionados.

2. **Identificación:** reconocimiento de necesidades funcionales, restricciones e inconsistencias.

3. **Planificación:** evaluación de alternativas técnicas y definición de la estrategia de implementación.

4. **Revisión:** evaluación crítica de las propuestas generadas por las herramientas de inteligencia artificial.

5. **Implementación:** selección y adaptación de soluciones según las necesidades del proyecto.

6. **Validación:** revisión del código y comprobación del funcionamiento mediante pruebas.

7. **Documentación:** registro de las decisiones técnicas y mantenimiento de un historial incremental de commits.

## 4. Organización de la documentación

- **[prompts/](./prompts/):** registro de las instrucciones utilizadas y extractos relevantes de las conversaciones con las herramientas de inteligencia artificial.

- **[planes/](./planes/):** registro de los planes de implementación y las propuestas técnicas generadas durante el desarrollo.

## 5. Evaluación de las propuestas

Las propuestas generadas por las herramientas de inteligencia artificial serán revisadas considerando los requerimientos funcionales, las buenas prácticas de desarrollo, la seguridad y la mantenibilidad del código.

Cada decisión será documentada según los siguientes criterios:

| Criterio | Descripción |
|---|---|
| Aceptado | Propuestas consideradas adecuadas para los requerimientos del proyecto. |
| Modificado | Propuestas adaptadas según el criterio técnico del desarrollador. |
| Descartado | Propuestas que no cumplen con los requerimientos o criterios técnicos establecidos. |

Cada decisión incluirá su respectiva justificación técnica y, cuando corresponda, las pruebas realizadas para validar su funcionamiento.

## 6. Paginación y acciones del catálogo

Se usó Codex para contrastar el PDF con la implementación, añadir paginación y búsqueda en el servidor y mostrar las acciones de cada fila mediante SVG. La sección 9 del PDF motivó conservar la respuesta completa de `GET /products` y añadir una ruta paginada. El diálogo de eliminación y su Server Action se reutilizan en la tabla. Se comprobaron ambos roles, la validación de parámetros, los límites de página y la comunicación entre Next.js, NestJS y PostgreSQL.
