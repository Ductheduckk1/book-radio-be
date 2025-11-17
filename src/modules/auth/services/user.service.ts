import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectLiteral } from 'typeorm/common/ObjectLiteral';

import { RedisClient, RedisService } from '@base/db/redis';
import { BaseCrudService } from '@base/api';
import { Logger, LoggingService } from '@base/logging';
import { randomString } from '@base/util';

import { UserStatus } from '@modules/users/enums/user.enum';
import { UserEntity } from '@modules/users/entities/user.entity';
import { getKeyCacheAbility } from '@modules/auth/helpers/user.helper';
import { LoginFirebaseDto } from '@modules/auth/dtos/auth.dto';

@Injectable()
export class UserService extends BaseCrudService<UserEntity> {
  readonly logger: Logger = new LoggingService().getLogger(UserService.name);
  private readonly cache: RedisClient = this.redisService.common;

  constructor(
    @InjectRepository(UserEntity)
    public readonly repository: Repository<UserEntity>,
    private readonly loggingService: LoggingService,
    private readonly redisService: RedisService,
  ) {
    super(UserEntity, repository, 'auth-user', loggingService.getLogger(UserService.name), {
      redisService,
    });
  }

  async getUserActive(option: Partial<UserEntity> | ObjectLiteral[]): Promise<UserEntity> {
    return this.repository
      .createQueryBuilder(this.alias)
      .where(option)
      .andWhere({
        status: UserStatus.ACTIVE,
      })
      .getOne();
  }

  async createUserFirebase(dto: LoginFirebaseDto): Promise<UserEntity> {
    const createUser = {
      ...dto,
      fullName: dto.fullName ?? dto.email,
      // isVerified: true,
    };
    const user = this.repository.create(createUser);
    void user.refreshAuthVersion();
    void user.setPassword(randomString(32));
    return user.save();
  }

  delCacheOne(email: string | number) {
    super.delCacheOne(email, 'auth-user');

    const abilityKeyPattern = getKeyCacheAbility('*', email);
    console.log({ abilityKeyPattern });
    void this.options.redisService.db.delByPattern(abilityKeyPattern);
  }

  async saveOtp(email: string, otp: string, ttlSeconds = 300) {
    const key = `login-otp:${email}`;
    await this.redisService.misc.set(key, otp, ttlSeconds);
  }

  async verifyOtp(email: string, otp: string): Promise<boolean> {
    const key = `login-otp:${email}`;
    const savedOtp = await this.redisService.misc.get(key);
    console.log({ savedOtp, otp });
    if (!savedOtp || savedOtp !== otp) return false;
    await this.redisService.misc.del(key);
    return true;
  }
}
