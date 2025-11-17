import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import * as Sentry from '@sentry/node';

import { Logger, LoggingService } from '@base/logging';
import { BusinessException, SYSTEM_ERROR } from '@base/api/exception';

import { config } from '@config';

@Catch()
export class UnknownExceptionsFilter implements ExceptionFilter {
  private logger: Logger = this.loggingService.getLogger('unknown-exceptions');
  constructor(private readonly loggingService: LoggingService) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    this.logger.error(exception);
    config.SENTRY_DNS && Sentry.captureException(exception);

    const e = new BusinessException({
      errorCode: SYSTEM_ERROR,
    });

    response.status(500).json(e.getResponse());
  }
}
