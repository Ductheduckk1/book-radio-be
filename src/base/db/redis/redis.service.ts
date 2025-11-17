import { Injectable } from '@nestjs/common';
import { createClient } from 'redis';
import { RedisClientOptions } from '@redis/client/dist/lib/client';
import { isObject } from 'lodash';
import Debug from 'debug';

import { ICacheKeys } from '@base/db/redis/cache.interface';
import { Logger, LoggingService } from '@base/logging';
import { reconnectStrategy } from '@base/db/redis/redis.helper';

import { config } from '@config';

const debug = Debug('backend:redis_cache');
const { REDIS_STORAGE } = config;

export function getKey({
  model = '',
  alias = '',
  userId = '',
  queryParams = {},
}: ICacheKeys): string {
  const stringQueryParams = Object.entries(queryParams)
    .map(([key, value]) => [key, JSON.stringify(value)].join('-').replace(/:/g, ''))
    .join(':');
  return [config.REDIS_KEY_PREFIX, model, alias + '' + userId, stringQueryParams]
    .filter((o) => o !== '')
    .join(':');
  // return `${config.REDIS_KEY_PREFIX}:${model}:${alias}${userId}:${stringQueryParams}`;
}

export function getKeySimple(
  model: string | number = '',
  alias: string | number = '',
  userId: string | number = '',
  queryParams: Record<any, any> = {},
): string {
  return getKey({ model, alias, userId, queryParams });
}

export class RedisClient {
  public readonly store: ReturnType<typeof createClient>;
  private logger: Logger;

  constructor(logger: Logger, options?: RedisClientOptions) {
    this.logger = logger;
    this.store = createClient({
      url: config.REDIS_URI,
      database: config.REDIS_STORAGE.COMMON,
      socket: { reconnectStrategy },
      ...options,
    });

    this.store.on('error', (error) => this.logger.error('Redis error: ', error?.message));
    void this.store.connect();
  }

  /**
   * @param key
   * @param value
   * @param exp (secs) time storage cache value
   */
  async set<T = any>(key: string, value: T, exp: number = -1): Promise<any> {
    debug('setCache', exp, key);
    const setValue = isObject(value) ? Object.assign(value, { _cache: true }) : value;
    const ret = await this.store.set(key, JSON.stringify(setValue));
    exp > 0 && (await this.store.expire(key, exp));
    return ret;
  }

  async get<T = string>(key: string, parse: boolean = true): Promise<T> {
    debug('getCache', key);
    const value = await this.store.get(key);
    return parse ? JSON.parse(value) : value;
  }

  async del(key: string) {
    return this.store.del(key);
  }

  async delByPattern(pattern: string): Promise<any> {
    const keys = await this.store.keys(pattern);
    await Promise.allSettled(keys.map(async (key) => this.store.del(key)));
  }

  async getByPattern(pattern: string): Promise<any[]> {
    const keys = await this.store.keys(pattern);
    return Promise.all(
      keys.map(async (key) => ({
        key,
        value: await this.get(key),
      })),
    );
  }

  async incrBy(key: string, count: number) {
    await this.store.incrBy(key, count);
  }

  async setNX(key: string, value: string) {
    return this.store.setNX(key, value);
  }

  async lPush(key: string, value: any) {
    return this.store.lPush(key, JSON.stringify(value));
  }

  async lRange(key: string, from: number = 0, to: number = -1) {
    return this.store.lRange(key, from, to);
  }

  async sAdd(key: string, value: any) {
    return this.store.sAdd(key, JSON.stringify(value));
  }

  async sMembers(key: string) {
    return this.store.sMembers(key);
  }

  async sRem(key: string, value: any) {
    return this.store.sRem(key, JSON.stringify(value));
  }

  async exists(key: string): Promise<number> {
    return this.store.exists(key);
  }

  getKey(cacheKeys: ICacheKeys): string {
    return getKey(cacheKeys);
  }
}

@Injectable()
export class RedisService {
  public setting: RedisClient;
  public common: RedisClient;
  public db: RedisClient;
  public api: RedisClient;
  public queue: RedisClient;
  public misc: RedisClient;

  constructor(private loggingService: LoggingService) {
    this.setting = new RedisClient(this.loggingService.getLogger('setting-redis'), {
      database: REDIS_STORAGE.SETTING,
    });
    this.common = new RedisClient(this.loggingService.getLogger('common-redis'), {
      database: REDIS_STORAGE.COMMON,
    });
    this.db = new RedisClient(this.loggingService.getLogger('db-redis'), {
      database: REDIS_STORAGE.DB,
    });
    this.api = new RedisClient(this.loggingService.getLogger('api-redis'), {
      database: REDIS_STORAGE.API,
    });
    this.queue = new RedisClient(this.loggingService.getLogger('queue-redis'), {
      database: REDIS_STORAGE.QUEUE,
    });
    this.misc = new RedisClient(this.loggingService.getLogger('misc-redis'), {
      database: REDIS_STORAGE.MISC,
    });
  }
}
