import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { SentMessageInfo } from 'nodemailer';
import { Address } from '@nestjs-modules/mailer/dist/interfaces/send-mail-options.interface';
import { Logger } from 'log4js';

import { LoggingService } from '@base/logging';

import { ConfigService } from '@config';

@Injectable()
export class MailService {
  private readonly logger: Logger = this.loggingService.getLogger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly config: ConfigService,
    private readonly loggingService: LoggingService,
  ) {}

  public async sendMail(
    receivers: string | Address | Array<string | Address>,
    subject: string,
    text?: string,
    template?: string,
    context?: Record<string, any>,
  ): Promise<SentMessageInfo> {
    if (!this.config.OTP_ENABLE) return;

    return await this.mailerService
      .sendMail({
        to: receivers,
        from: `SoundVerse <${this.config.EMAIL_USER}>`,
        subject,
        text,
        template,
        context,
      })
      .catch((err) => {
        this.logger.error(err);
        throw err;
      });
  }
}
