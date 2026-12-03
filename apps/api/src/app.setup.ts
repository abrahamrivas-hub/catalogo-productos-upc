import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { createValidationPipe } from './common/validation.pipe';

/** Aplica la configuración HTTP compartida por el arranque y las pruebas. */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  app.enableCors({
    origin: config
      .get<string>('CORS_ORIGIN', 'http://localhost:3001')
      .split(',')
      .map((origin) => origin.trim()),
  });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
}
