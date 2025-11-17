import { getKey } from '@base/db/redis';

export function getKeyCacheAbility(companyId: number | string, email: string | number) {
  return getKey({
    model: 'auth-ability',
    alias: 'getOne:',
    userId: [companyId, email].join(':'),
  });
}
