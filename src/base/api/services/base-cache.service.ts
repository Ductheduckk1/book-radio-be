import Debug from 'debug';

import { IServiceOptions } from '@base/api/services/generic.service';
import { getCacheKey } from '@base/db/cache-api';

import { User } from '@modules/auth';

const debug = Debug('backend:BaseCacheService');

export class BaseCacheService {
  constructor(protected options?: IServiceOptions) {}

  /* Cache DB */
  getKeyCacheList(uniqueId: string | number, filter?: Record<any, any>, modelName?: string) {
    return !uniqueId || !this.options?.redisService
      ? undefined
      : this.options.redisService.db.getKey({
          model: modelName ?? this.options.alias,
          alias: 'getList:',
          userId: uniqueId.toString(),
          queryParams: filter ?? {},
        });
  }

  delCacheList(uniqueId: string | number, modelName?: string) {
    const key = this.getKeyCacheList(uniqueId, null, modelName);
    if (!key) return;

    void this.options.redisService.db.delByPattern(key + '*');
  }

  getKeyCacheOne(uniqueId: string | number, modelName?: string) {
    return !uniqueId || !this.options?.redisService
      ? undefined
      : this.options.redisService.db.getKey({
          model: modelName ?? this.options.alias,
          alias: 'getOne:',
          userId: uniqueId.toString(),
        });
  }

  delCacheOne(uniqueId: string | number, modelName?: string) {
    const key = this.getKeyCacheOne(uniqueId, modelName);
    if (!key) return;

    void this.options.redisService.db.del(key);
  }

  /* Cache API */
  protected getKeyCacheApi(userId: number) {
    return getCacheKey([userId], this.options?.cacheApi?.urlSuffix);
  }

  delCacheApi(userId?: number, user?: User) {
    if (!this.options?.cacheApi || (!userId && !user)) return;

    const cacheKey = this.getKeyCacheApi(userId ?? user.id) + '*';
    debug('delCacheApi', cacheKey);
    void this.options.redisService.api.delByPattern(cacheKey);
  }
}
