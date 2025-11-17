import { redisInsStore } from 'cache-manager-redis-yet';
import { CacheModule, Global, Module } from '@nestjs/common';
import { createClient, RedisClientOptions, RedisClientType } from 'redis';
import { Config } from 'cache-manager';

import { reconnectStrategy } from '@base/db/redis/redis.helper';

import { config } from '@config';

async function createStore(options: RedisClientOptions & Config) {
  const redisCache = createClient(options);
  redisCache.on('error', (err) => console.log('Redis error: ', err?.message, new Date()));

  await redisCache.connect();
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return redisInsStore(redisCache as RedisClientType, options);
}

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      useFactory: async () => ({
        store: await createStore({
          database: config.REDIS_STORAGE.API,
          url: config.REDIS_URI,
          ttl: config.CACHE_TIMEOUT,
          socket: { reconnectStrategy },
        }),
      }),
      isGlobal: true,
    }),
  ],
})
export class CacheApiModule {}
