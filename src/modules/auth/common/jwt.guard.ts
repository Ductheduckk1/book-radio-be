import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { isInstance } from 'class-validator';

import { LoggingService, Logger } from '@base/logging';
import { BaseException, Unauthorized } from '@base/api/exception';

import { IS_PUBLIC_KEY } from '@modules/auth';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  readonly logger: Logger = new LoggingService().getLogger(JwtAuthGuard.name);

  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    if (err || !user) {
      if (isInstance(err, BaseException)) throw err;

      this.logger.warn({ err, user });
      throw new Unauthorized({ errorCode: 'JWT.AUTH_FAIL' });
    }
    return user;
  }
}
