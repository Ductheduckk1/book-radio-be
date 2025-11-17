import { join } from 'path';

import { MailerModule } from '@nestjs-modules/mailer';
import { Module } from '@nestjs/common';

import { MailService } from '@base/mail/mail.service';

import { ConfigModule, ConfigService } from '@config';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.EMAIL_HOST,
          port: config.EMAIL_PORT,
          requireTLS: config.EMAIL_USE_TLS,
          auth: {
            user: config.EMAIL_USER,
            pass: config.EMAIL_PASSWORD,
          },
          // service: 'yandex',
          secure: config.EMAIL_PORT === 465, // STARTTLS
        },
        template: {
          dir: join(process.cwd(), 'dist', 'base', 'mail', 'templates'),
          options: {
            strict: true,
          },
        },
      }),
    }),
    ConfigModule,
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
