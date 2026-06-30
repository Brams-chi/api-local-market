import { NestFactory }        from '@nestjs/core';
import { AppModule }          from './app.module';
import helmet                 from 'helmet';
import { rateLimit }          from 'express-rate-limit';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { ResponseInterceptor } from './common/response.interceptor';
import { ZodValidationPipe }   from './common/zod-validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Seguridad
  app.use(helmet());
  app.use(rateLimit({ windowMs: 60_000, max: 100 }));
  app.enableCors({ origin: '*' }); // ajustar en producción

  // Prefijo global de la API
  app.setGlobalPrefix('api/v1');

  // Pipe, filtro e interceptor globales
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`LocalMarket API running on port ${port}`);
}
bootstrap();