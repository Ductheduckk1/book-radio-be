import {
  CACHE_TTL_METADATA,
  CacheInterceptor,
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Observable, of, tap } from 'rxjs';
import { isFunction, isNil } from '@nestjs/common/utils/shared.utils';
import Debug from 'debug';

import { getCacheKey } from '@base/db/cache-api/cache.helper';

import { config } from '@config';

const debug = Debug('backend:CacheInterceptor');

export class HttpCacheInterceptor extends CacheInterceptor {
  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    if (!config.ENABLE_CACHE_API) {
      return next.handle();
    }

    const key = this.trackBy(context);
    const ttlValueOrFactory =
      this.reflector.get(CACHE_TTL_METADATA, context.getHandler()) ?? config.CACHE_TIMEOUT;

    if (!key) {
      return next.handle();
    }
    try {
      const value = await this.cacheManager.get(key);
      if (!isNil(value)) {
        if (value?.meta) {
          value.meta.cached = true;
          return of(value);
        } else {
          return of({ data: value, meta: { cached: true } });
        }
      }
      const ttl = isFunction(ttlValueOrFactory)
        ? await ttlValueOrFactory(context)
        : ttlValueOrFactory;
      return next.handle().pipe(
        tap(async (response) => {
          // provide ttl directly as 3rd argument, instead of wrapping it to an object
          const args = isNil(ttl) ? [key, response] : [key, response, ttl];

          try {
            await this.cacheManager.set(...args);
          } catch (err) {
            Logger.error(
              `An error has occured when inserting "key: ${key}", "value: ${response}"`,
              'CacheInterceptor',
            );
          }
        }),
      );
    } catch {
      return next.handle();
    }
  }
}

@Injectable()
export class CacheManager5Intereptor extends HttpCacheInterceptor {
  trackBy(context: ExecutionContext): string | undefined {
    const keys = super.trackBy(context).split('/');
    const key = keys.pop();

    const req = context.switchToHttp().getRequest();
    const userId = req.user?.id;
    if (!userId) return undefined;

    const paths = keys.splice(3, 5);
    const cacheKey = getCacheKey([userId, ...paths], key);
    debug('getCache', cacheKey);
    return cacheKey;
  }
}
