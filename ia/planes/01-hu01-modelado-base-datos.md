# Plan de implementación de la HU-01

Propongo conservar las 120 filas originales en PostgreSQL y publicar 109 productos en el catálogo. Con las reglas descritas abajo, quedarían 5 categorías, 17 subcategorías, 1 fila duplicada exacta y 10 filas pendientes de revisión. El catálogo mantendría un UPC único por producto y cada decisión de importación quedaría trazable a su fila de origen. Los conteos son una proyección del análisis del CSV.

## 1. Estado actual del proyecto

- main tiene cuatro commits que inicializan el repositorio, NestJS, Next.js y las dependencias base. El árbol de trabajo ya contiene cambios locales en los manifiestos del backend y archivos sin seguimiento, entre ellos el esquema y la configuración de Prisma.
- NestJS conserva el módulo inicial y las pruebas del scaffold. Next.js también conserva su estructura inicial. Hay un borrador de Prisma con Category, SubCategory, Product, User e ImportRow. Aún faltan las migraciones, la integración con NestJS y el importador. AppModule (backend/src/app.module.ts) · Esquema Prisma (backend/prisma/schema.prisma)
- El backend tiene Prisma y su adaptador PostgreSQL en la versión instalada 7.10.1, además de csv-parse y bcrypt. El docker-compose.yml entregado configura PostgreSQL 16, un volumen persistente y el montaje del CSV en modo de solo lectura. La inspección se limitó a los archivos y las dependencias instaladas. Dependencias del backend (backend/package.json) · Docker Compose (docker-compose.yml)

## 2. Requerimientos y criterios de aceptación

La HU-01 es obligatoria. El PDF define seis criterios de aceptación y exige que el esquema sea reproducible, que la carga tenga un comando documentado y que PostgreSQL haga cumplir las relaciones. Enunciado, secciones 4 a 8 (PruebaTecnica_Productos_UPC.pdf)

| Criterio | Cómo se demostraría |
|---|---|
| 1. Navegar de categoría a subcategorías y de subcategoría a productos y categoría | Consultas de integración recorren ambas relaciones. |
| 2. Cada producto pertenece a una sola subcategoría | PostgreSQL exige una FK obligatoria a una subcategoría existente. |
| 3. Cargar todas las filas tal como vienen | Se recuperan las 120 filas originales, incluidas las incompatibles con el catálogo. Esta interpretación requiere aprobación. |
| 4. Mostrar un resumen de la carga | El comando informa categorías, subcategorías y productos cargados, además de filas conservadas, duplicadas y pendientes. |
| 5. Reejecutar sin duplicar información | La segunda ejecución conserva los conteos, los datos de auditoría y los hashes existentes. |
| 6. Crear las cuentas de prueba | Existen admin@prueba.local y manager@prueba.local con sus roles y hashes verificables. El login completo se comprobará con la HU-03. |

## 3. Modelo de datos y relaciones

| Entidad | Diseño propuesto |
|---|---|
| Category | code como PK y name opcional. El CSV trae códigos y el nombre puede quedar nulo. |
| SubCategory | code como PK y categoryCode como FK obligatoria e indexada. Los códigos observados, normalizados, identifican cada subcategoría de forma global. |
| Product | id interno autogenerado, upcCode obligatorio como VARCHAR(12) con UNIQUE y un CHECK de 12 dígitos ASCII. upcDescription obligatoria y FK indexada a SubCategory. La categoría se obtiene por esa relación. Cuando la futura API reciba ambos códigos, validará que correspondan entre sí. |
| User | id, username único, passwordHash y rol explícito ADMIN o MANAGER. Las cuentas de prueba se crean mediante el comando de carga y sus hashes existentes se conservan en cada reejecución. |
| ImportRow | SHA-256 del archivo, posición del registro y línea de origen para diagnóstico, rawData en TEXT, estado, motivo y FK opcional al producto publicado. La combinación de hash y posición identifica cada fila, incluso si el Id del CSV se repite. Si se elimina un producto, la referencia puede quedar nula y la fila original se conserva. |

Usaría TIMESTAMPTZ(3) para dateAdded y updatedDate. La carga asignaría explícitamente los instantes históricos. Para las futuras escrituras, el backend controlaría la fecha de modificación y el usuario autenticado. La API serializaría en UTC con Z y con la precisión de segundos que pide el PDF. AddedBy y ModifiedBy históricos se conservan como texto. Los cinco nombres del CSV son atribuciones de origen y el archivo carece de información para vincularlos con cuentas de autenticación.

## 4. Configuración de Prisma con NestJS

1. Partir del prisma7.config.ts generado por Prisma 7.10.1. Definir una ruta explícita al .env de la raíz para el CLI y configurar NestJS para resolver la misma DATABASE_URL, dando prioridad a las variables del entorno. Documentar desde qué directorio se ejecuta cada comando. Configuración de Prisma 7 · Convención de nombres en Prisma 7.10+
2. Mantener el generador prisma-client con salida en backend/src/generated/prisma y moduleFormat = "cjs", en línea con el borrador y el backend actual. Incorporar un PrismaModule con un único PrismaService que inicialice el cliente mediante PrismaPg y lo desconecte al cerrar el proceso. Verificar generación, compilación y arranque en el entorno objetivo. Integración oficial con NestJS
3. Crear una migración inicial revisable con las FK, los índices y los CHECK acordados. Usar prisma migrate dev para desarrollarla y prisma migrate deploy para aplicar la migración versionada. Exponer la carga como npm run db:seed, mediante un comando local que reutilice la conexión y el importador. Aprovechar la compilación de NestJS para evitar otra dependencia de ejecución de TypeScript.
4. Documentar Node 22 LTS a partir de 22.12. El equipo tiene Node 24.21.0 y el paquete local de Prisma lo admite, pero el PDF propone Node 20 o 22. La verificación de entrega se haría con Node 22.

## 5. Estrategia de importación

El archivo tiene 120 registros de datos en UTF-8. Dos descripciones incluyen saltos de línea válidos dentro de comillas, y una fila tiene una coma sin escapar. Un parser CSV estricto se detiene en la línea 116, por lo que la lectura debe conservar el texto crudo y permitir detectar esa anomalía sin desplazar los campos silenciosamente. CSV original (data/productos.csv)

| Hallazgo verificado | Tratamiento propuesto |
|---|---|
| Id=2 aparece dos veces con contenido idéntico. Id=50 aparece en dos productos con UPC distintos. | Publicar una vez el duplicado exacto y conservar ambas filas. Publicar los dos productos con Id=50 usando IDs internos. |
| El UPC 731135748917 aparece con dos descripciones distintas (Id=9 y 101). | Conservar las dos filas como pendientes hasta que negocio determine cuál representa el UPC. |
| Hay un UPC válido con cero inicial (010433218194), uno de 11 dígitos (10433218194), uno en notación científica (4.24E+11) y uno con la letra O (32871O122691). | Conservar el primero como texto. Dejar los otros tres pendientes. Rellenar el de 11 dígitos con un cero produciría justamente el UPC válido ya presente. |
| Id=107 trae espacios alrededor del UPC y Id=108 usa lac/lac-yog. | Recortar únicamente los espacios externos del UPC y normalizar esos códigos a LAC/LAC-YOG. Registrar los motivos y conservar los originales. |
| Id=112 indica BEB/LAC-LEC, Id=113 omite la categoría con LIM-PAP, e Id=114 omite la subcategoría. | Para 112 y 113, usar la categoría establecida por las demás filas coherentes de esa subcategoría y registrar la decisión. Dejar 114 pendiente porque SNK admite varias subcategorías. |
| Id=111 carece de descripción. Id=115 trae el 30 de febrero, Id=116 usa una fecha local sin zona e Id=117 fue modificado antes de su alta. | Conservar las cuatro filas como pendientes. Evitar inferir una descripción, una zona horaria o una fecha corregida. |
| Id=109 y 110 tienen descripciones multilínea entre comillas. Id=118 contiene Cereal Maíz Azucarado 500g, Pack 2 sin escapar la coma. | Usar csv-parse para los campos entre comillas. Recuperar 118 uniendo los fragmentos de descripción únicamente si el ID y los siete campos finales pasan las validaciones y la interpretación es inequívoca. |

Flujo del comando. Leer el archivo y calcular su SHA-256, validar UTF-8 y encabezado, y analizar los registros como arreglos con su texto original. Construir primero el mapa de clasificación y agrupar por UPC normalizado para distinguir duplicados exactos de colisiones. Preparar las filas antes de abrir una transacción. En una única transacción, serializar las ejecuciones del comando con un bloqueo transaccional, comprobar el hash y guardar categorías, subcategorías, productos, filas originales y cuentas de prueba. Las restricciones únicas de PostgreSQL siguen siendo la garantía de integridad. Un fallo de escritura revierte la carga completa.

Para un hash ya procesado, el comando devuelve el resultado anterior y reporta cero inserciones. Una versión distinta del archivo se trata como una nueva entrada de origen. Si encuentra un UPC ocupado con datos diferentes, registra la colisión para revisión. Así la carga inicial puede repetirse sin sobrescribir ediciones del catálogo, restablecer contraseñas ni recrear productos eliminados de un archivo ya procesado.

## 6. Validaciones y pruebas necesarias

- Parser y reglas. Cubrir los 120 registros, los acentos, las comas y comillas escapadas, las descripciones multilínea y la recuperación acotada de Id=118. Comprobar que cada fila original se pueda recuperar y tenga un resultado. Validar el calendario y la cronología de fechas, además del formato.
- Migración e integridad. Aplicar la migración en una base PostgreSQL 16 vacía. Probar las dos direcciones de las relaciones y el rechazo de FK inválidas, UPC duplicados y códigos que incumplan el formato. Verificar el cero inicial y los instantes históricos recuperados.
- Carga y reejecución. Verificar 5 categorías, 17 subcategorías, 109 productos, 120 filas de origen y 2 cuentas en una base limpia. Ejecutar la carga dos veces, también de forma concurrente, y simular un fallo de escritura para comprobar la reversión. Comparar los valores de auditoría y los hashes entre ejecuciones.
- Cuentas iniciales. Comprobar con bcrypt.compare las credenciales de prueba y verificar los roles. Mantener la comprobación del login HTTP en la HU-03.
- Entrega reproducible. Validar y generar Prisma Client, compilar NestJS, ejecutar las pruebas con Jest y seguir el README desde una base vacía usando el Compose entregado.

## 7. Inconsistencias y decisiones para aprobación

| Tensión | Decisión recomendada y alternativa |
|---|---|
| 120 filas tal cual, UPC único y clasificación obligatoria. | Aprobar la conservación íntegra en ImportRow con 109 productos publicables. Si el evaluador exige 120 productos visibles, hace falta un CSV corregido por negocio o cambiar explícitamente las reglas del catálogo, ya que algunas filas incumplen esas reglas. Para el UPC en disputa también es posible elegir la fila más reciente, pero eso presupone que representa una corrección del mismo producto. |
| UPC numérico en la nota técnica. | Guardarlo como texto indexado. El archivo demuestra que el cero inicial es parte del identificador. Validar 12 dígitos como pide el PDF y dejar el dígito de control fuera del criterio hasta que negocio confirme que el catálogo exige UPC-A válidos. |
| Contraseñas legibles para soporte. | Usar el bcrypt instalado y reservar el restablecimiento para el caso en que soporte deba ayudar a recuperar acceso. Las credenciales documentadas de las dos cuentas son datos de prueba. |
| Auditoría histórica frente a auditoría editable en el formulario. | Importar los valores históricos y, en la HU-02, asignar desde el servidor los valores de auditoría de nuevas operaciones. Si se necesita editar datos históricos como función de negocio, definirla expresamente. |
| Repositorio público y exigencia de incluir .env. | Entregar .env.example con valores de demostración y pasos reproducibles. La configuración local conserva el .env ignorado. |
| La HU-03 pide contraseñas en la URL, secreto JWT recibido del cliente y tokens sin caducidad. | Registrar la discrepancia para la HU-03. La propuesta para esa historia sería login por POST, secreto bajo control de la API, expiración y token en Authorization: Bearer. En la HU-01 la decisión concreta se limita al esquema de usuarios y sus hashes. |

La implementación quedaría ordenada en esquema y migración → integración de Prisma → comando de carga → verificación en PostgreSQL → README y registro en ia/. La decisión principal para aprobar el plan es si el criterio 3 acepta 120 filas conservadas y 109 productos publicados, junto con las reglas de recuperación de la tabla.

Esta revisión fue de solo lectura. No modifiqué archivos, ejecuté migraciones ni hice commits.

## Evaluación del desarrollador

### Propuestas aceptadas

- Uso de Prisma como ORM.
- Modelo relacional de categorías, subcategorías y productos.
- UPC almacenado como texto para preservar los ceros iniciales.
- Uso de TIMESTAMPTZ para los campos de fechas.
- Almacenamiento de contraseñas mediante hash.
- Conservación de los registros originales mediante ImportRow.
- Importación idempotente mediante restricciones de unicidad
  y transacciones.

### Propuestas modificadas

- Simplificar el mecanismo de importación para mantener
  una solución acorde con el alcance de la prueba técnica.
- Priorizar las pruebas funcionales y de integridad antes
  de incorporar pruebas avanzadas.

### Propuestas pospuestas

- Bloqueos específicos para importaciones concurrentes.
- Pruebas exhaustivas de concurrencia.
- Cambio de versión local de Node.js.

### Justificación

Se prioriza una solución funcional, mantenible y reproducible
que garantice la integridad de los datos, considerando el
alcance del proyecto y el tiempo disponible para la entrega.

## Validación del desarrollador

Después de revisar los resultados proporcionados por Codex,
se ejecutaron nuevamente los comandos de validación desde
el entorno local.

| Comando | Resultado |
|---|---|
| npx prisma validate | Esquema válido |
| npx prisma migrate status | Migración aplicada |
| npm run build | Compilación exitosa |
| npm test -- --runInBand | 4 pruebas exitosas |
| npm run test:e2e -- --runInBand | 1 prueba exitosa |
| npm run db:seed | Cero inserciones adicionales |

### Resultado de la carga

- Categorías: 5.
- Subcategorías: 17.
- Productos: 109.
- Usuarios: 2.
- Registros originales: 120.
- Registros duplicados: 1.
- Registros pendientes de revisión: 10.

### Conclusión

Se comprobó que la carga inicial puede ejecutarse
nuevamente sobre el mismo archivo sin duplicar información.

Los registros con inconsistencias se mantienen almacenados
para revisión, preservando los datos originales y la
integridad del catálogo.

La prueba E2E actual corresponde al endpoint inicial de
NestJS. Las pruebas de los endpoints de negocio se
incorporarán durante las siguientes historias de usuario.

## La compatibilidad con Node.js 22 y las pruebas de
concurrencia quedan pendientes de validación.