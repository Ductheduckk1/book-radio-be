import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';

import { LoggingService } from '@base/logging';
import { BaseCrudService } from '@base/api/services/base-crud.service';
import { getKeySimple, RedisService } from '@base/db/redis';

import { UpdateMeDto } from '@modules/users/dtos/user.dto';
import { UserEntity } from '@modules/users/entities/user.entity';
import { getKeyCacheAbility } from '@modules/auth/helpers/user.helper';

@Injectable()
export class UserService extends BaseCrudService<UserEntity> {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly repository: Repository<UserEntity>,
    private readonly loggingService: LoggingService,
    private readonly redisService: RedisService,
  ) {
    super(UserEntity, repository, 'user', loggingService.getLogger(UserService.name));
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  async actionPreUpdateOne<T>(dto: T & UpdateMeDto, entity: UserEntity) {
    return dto;
  }

  protected async actionPostUpdateOne(newRecord: UserEntity): Promise<UserEntity> {
    this.delCacheOne(newRecord.email);
    return newRecord;
  }

  protected getCacheKey(email: string) {
    return getKeySimple('auth', email);
  }

  delCacheOne(email: string) {
    super.delCacheOne(email, 'auth-user');

    const abilityKeyPattern = getKeyCacheAbility('*', email);
    void this.options.redisService.db.delByPattern(abilityKeyPattern);
  }

  async updateMe(userId: number, dto: UpdateMeDto) {
    await this.repository.update(userId, {
      ...(dto.fullName && { fullName: dto.fullName }),
      ...(dto.avatar && { avatar: dto.avatar }),
      ...(dto.gender != null && { gender: dto.gender }),
      ...(dto.dateOfBirth && { dateOfBirth: dto.dateOfBirth }),
    });

    return await this.repository.findOne({ where: { id: userId } });
  }
}
