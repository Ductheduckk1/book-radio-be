import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';
import _ from 'lodash';

import * as HttpExc from '@base/api/exception';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected getCustomTracker(req: Request): string {
    return req.method.toUpperCase() === 'POST' ? req.url : null;
  }

  protected throwThrottlingException(context: ExecutionContext) {
    throw new HttpExc.TooManyRequests({
      message: this.errorMessage,
      data: {
        retryAfter: _.get(context, 'timeToExpire'),
      },
    });
  }

  async handleRequest(context: ExecutionContext, limit: number, ttl: number): Promise<boolean> {
    const { req, res } = this.getRequestResponse(context);

    // Return early if the current user agent should be ignored.
    if (Array.isArray(this.options.ignoreUserAgents)) {
      for (const pattern of this.options.ignoreUserAgents) {
        if (pattern.test(req.headers['user-agent'])) {
          return true;
        }
      }
    }

    const ipTracker = this.getTracker(req);
    const customTracker = this.getCustomTracker(req as Request);

    if (!customTracker) return true;

    const key = this.generateKey(context, ipTracker + customTracker);
    const { totalHits, timeToExpire } = await this.storageService.increment(key, ttl);

    if (totalHits > limit) {
      res.header('Retry-After', timeToExpire);
      _.set(context, 'timeToExpire', timeToExpire);
      this.throwThrottlingException(context);
    }

    res.header(`${this.headerPrefix}-Reset`, timeToExpire);
    return true;
  }
}
