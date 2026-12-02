
# HU-01 - Modelo de datos y carga inicial

## Herramienta utilizada

Codex CLI (OpenAI)

## Fecha

1 de diciembre de 2026

## Contexto

Después de realizar la lectura de los requerimientos y
consultar alternativas técnicas con ChatGPT, se definieron
consideraciones iniciales para el modelado de la base de
datos y la importación del archivo CSV.

## Objetivo de la consulta

Evaluar las consideraciones técnicas iniciales, identificar
posibles inconsistencias y obtener un plan de implementación
antes de realizar modificaciones en el código.

## Prompt utilizado

Quiero que analices el proyecto actual y las instrucciones de la prueba técnica contenidas en PruebaTecnica_Productos_UPC.pdf.

El stack establecido es NestJS, Next.js, TypeScript, PostgreSQL y Prisma 7.

Quiero comenzar con la HU-01: modelo de datos y carga inicial del CSV.

Mis consideraciones técnicas para esta implementación son:

- Mantener una arquitectura modular y sencilla.
- Aplicar buenas prácticas de desarrollo y principios SOLID cuando corresponda.
- Almacenar los códigos UPC como cadenas de texto para conservar los ceros iniciales.
- Utilizar TIMESTAMPTZ para los campos de fechas.
- Garantizar la integridad referencial de las entidades.
- Almacenar las contraseñas mediante hash.
- Identificar las inconsistencias del CSV y proponer una estrategia para conservar los datos originales.
- Garantizar una importación idempotente.
- Mantener el docker-compose.yml original.
- Evitar sobreingeniería y dependencias innecesarias.

Revisa el estado actual del repositorio y analiza el archivo data/productos.csv.

Genera un plan de implementación que incluya:

1. Estado actual del proyecto.
2. Requerimientos y criterios de aceptación de la HU-01.
3. Modelo de datos y relaciones.
4. Configuración de Prisma con NestJS.
5. Estrategia de importación del CSV.
6. Validaciones y pruebas necesarias.
7. Posibles inconsistencias de los requerimientos y alternativas de solución.

Evalúa críticamente las consideraciones técnicas anteriores y propón mejoras si identificas alguna.

Por el momento, realiza únicamente el análisis y la planificación. No modifiques archivos, no ejecutes migraciones ni realices commits hasta que apruebe el plan.

## Plan generado

Consultar el documento:
[Plan de implementación HU-01](../planes/01-hu01-modelado-base-datos.md)