import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configureSwagger(app: INestApplication): void {
  if (process.env.NODE_ENV !== 'development') return;

  const config = new DocumentBuilder()
    .setTitle('Catálogo de productos UPC')
    .setDescription('API de autenticación y gestión del catálogo de productos.')
    .setVersion('1.0')
    .addTag('Autenticación')
    .addTag('Productos')
    .addTag('Categorías')
    .addBearerAuth()
    .addTag('Salud')
    .build();

  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, config, { autoTagControllers: false }),
  );
}
