import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { isInstance } from 'class-validator';

import { LoggingService, Logger } from '@base/logging';
import { BaseException, Unauthorized } from '@base/api/exception';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh-token') {
  readonly logger: Logger = new LoggingService().getLogger(JwtRefreshGuard.name);

  handleRequest(err: any, user: any) {
    if (err || !user) {
      if (isInstance(err, BaseException)) throw err;

      this.logger.warn({ err, user });
      throw new Unauthorized({ errorCode: 'JWT.REFRESH_AUTH_FAIL' });
    }
    return user;
  }
}
