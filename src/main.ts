import { join } from 'path';

import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { useContainer } from 'class-validator';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import * as bodyParser from 'body-parser';
import * as express from 'express';
import { VersioningType } from '@nestjs/common';

import { LoggingService } from '@base/logging';
import { initSwagger } from '@base/swagger';
import {
  ValidationPipe,
  HttpExceptionFilter,
  UnknownExceptionsFilter,
  ResponseTransformInterceptor,
  useMorgan,
  exceptionFactory,
} from '@base/middleware';

import { config } from '@config';
import { AppModule } from '@app.module';

async function bootstrap() {
  initializeTransactionalContext();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const loggingService = app.get(LoggingService);
  const logger = loggingService.getLogger();

  app.set('trust proxy', true);
  app.enableCors(config.CORS);
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });
  app.use(bodyParser.json({ limit: '10mb' }));
  app.use(rateLimit(config.RATE_LIMIT));
  app.use(useMorgan(loggingService.logger.access));
  app.use(helmet());
  app.use('/favicon.ico', express.static(config.STATIC_PATH + '/favicon.ico'));
  app.use(`/${config.UPLOAD_PATH}`, express.static(join(__dirname, '..', config.UPLOAD_PATH)));

  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalFilters(new UnknownExceptionsFilter(loggingService));
  app.useGlobalFilters(new HttpExceptionFilter(loggingService));
  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory,
      whitelist: true,
      stopAtFirstError: true,
    }),
  );

  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  initSwagger(app);

  await app.listen(config.PORT);
  const hostname = config.HOST;
  logger.info('Server time: ' + new Date().toString());
  logger.info(`Local/public ip: ${String(config.LOCAL_IP)} - ${String(config.PUBLIC_IP)}`);
  logger.info(`Running app on: ${hostname}`);
  logger.info(`Api Document: ${hostname}/apidoc`);
  logger.info(`Api gateway: ${hostname}/api`);
}

void bootstrap();
