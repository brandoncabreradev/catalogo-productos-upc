import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { resolve } from 'node:path';
import { PrismaModule } from '../database/prisma.module';
import { CatalogImportService } from './catalog-import.service';

@Module({
  imports: [PrismaModule],
  providers: [CatalogImportService],
})
class SeedModule {}

async function seed(): Promise<void> {
  const path = resolve(__dirname, '../../../data/productos.csv');
  const app = await NestFactory.createApplicationContext(SeedModule, {
    logger: ['error'],
    abortOnError: false,
  });
  try {
    const summary = await app.get(CatalogImportService).run(path);
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await app.close();
  }
}

seed().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Falló la carga inicial.',
  );
  process.exitCode = 1;
});
