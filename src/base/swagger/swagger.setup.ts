import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

import { config } from '@config';

export function initSwagger(app: INestApplication) {
  if (config.NODE_ENV === config.PROD) return;

  const SR = config.SR;
  const configSwagger = new DocumentBuilder()
    .setTitle(SR.PRODUCT_NAME)
    .setDescription('Description document for Rest API')
    .setVersion(SR.VERSION)
    .setContact(SR.SIGNATURE, SR.SUPPORT.URL, SR.SUPPORT.EMAIL)
    .setExternalDoc('Backend overview', config.HOST + '/overview')
    .setLicense('Postman API Docs', '/apidoc-json')
    .addServer('/', 'This server')
    .addServer(config.HOST, 'Current server throw nginx')
    .addServer(`http://${config.PUBLIC_IP}:${config.PORT}`, 'Current server')
    .addServer('http://localhost:' + config.PORT, 'Localhost')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, configSwagger);
  SwaggerModule.setup('/apidoc', app, document, {
    customSiteTitle: SR.PRODUCT_NAME + ' API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
    customfavIcon: '/favicon.ico',
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
