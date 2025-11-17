import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';

import { reconnectStrategy } from '@base/db/redis/redis.helper';

import { config } from '@config';

@Module({
  imports: [
    BullModule.forRoot({
      url: config.REDIS_URI,
      prefix: config.REDIS_KEY_PREFIX + '_bull',
      redis: {
        db: config.REDIS_STORAGE.QUEUE,
        retryStrategy: reconnectStrategy,
      },
    }),
  ],
  providers: [],
  exports: [],
})
export class QueueModule {}
