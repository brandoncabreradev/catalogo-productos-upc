import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureCors } from './configure-cors';
import { configureSwagger } from './configure-swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureCors(app);
  configureSwagger(app);
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
