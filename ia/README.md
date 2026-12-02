# Registro de uso de inteligencia artificial

**Proyecto:** Catálogo de Productos UPC  
**Desarrollador:** Brandon Cabrera

## 1. Objetivo

Documentar de manera ordenada y transparente el uso de herramientas de inteligencia artificial durante el proceso de desarrollo de la prueba técnica Catálogo de Productos UPC.

## 2. Herramientas utilizadas

| Herramienta | Propósito |
|---|---|
| ChatGPT | Herramienta de apoyo y consulta técnica para contrastar la interpretación de los requerimientos, evaluar alternativas y reforzar buenas prácticas de desarrollo. |
| Codex CLI | Agente de implementación y revisión del repositorio. Los registros lo identifican en el modelado, autenticación y roles, CRUD, frontend, paginación y salud. La fase 07 registra la auditoría y la preparación de la entrega con Codex. |
| Cursor | Entorno de desarrollo con asistencia de IA para código y revisión, según el registro general original. Los documentos disponibles no atribuyen a Cursor prompts o cambios concretos por fase. |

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

## 6. Índice de fases

| Fase | Tema | Prompts y fuentes | Plan o registro |
|---|---|---|---|
| 01 | Modelo y carga inicial | [Prompts](prompts/01-hu01-modelado-base-datos.md) | [Plan](planes/01-hu01-modelado-base-datos.md) |
| 02 | Autenticación y roles | [Prompts](prompts/02-autenticacion-y-roles.md) | [Plan](planes/02-autenticacion-y-roles.md) |
| 03 | CRUD y Swagger | [Prompts](prompts/03-crud-productos.md) | [Plan](planes/03-crud-productos.md) |
| 04 | Frontend | [Prompts](prompts/04-frontend.md) | [Plan](planes/04-frontend.md) |
| 05 | Paginación y navegación | [Fuentes disponibles](prompts/05-paginacion.md) | [Decisiones registradas](planes/05-paginacion.md) |
| 06 | Health Check | [Prompts](prompts/06-health-check.md) | [Plan](planes/06-health-check.md) |
| 07 | Auditoría y preparación de la entrega | [Extractos](prompts/07-entrega.md) | [Alcance y cambios](planes/07-entrega.md) |
