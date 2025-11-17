import { config } from '@config';

export function getCacheKey(folders: (string | number)[], key?: string): string {
  const keys = [config.REDIS_KEY_PREFIX, ...folders];
  key && keys.push(key);
  return keys.join(':');
}
