import { CacheModule, Global, Module } from '@nestjs/common';

import { MemcachedService } from '@base/db/cache/memcached.service';

@Global()
@Module({
  imports: [CacheModule.register({ ttl: 0 })],
  providers: [MemcachedService],
  exports: [MemcachedService],
})
export class MemcachedModule {}
