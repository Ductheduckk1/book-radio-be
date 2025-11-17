import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

import { RedisClient, RedisService } from '@base/db/redis';
import * as HttpExc from '@base/api/exception';
import { Logger, LoggingService } from '@base/logging';

import { IJwtPayload } from '@modules/auth/interfaces/jwt.interface';
import { UserEntity } from '@modules/users/entities/user.entity';
import { UserStatus } from '@modules/users/enums/user.enum';
import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';
import { UserService } from '@modules/auth/services/user.service';
import { LoginSessionService } from '@modules/auth/services/login-session.service';

import { config } from '@config';

@Injectable()
export class JwtAuthService {
  private readonly logger: Logger = new LoggingService().getLogger(JwtAuthService.name);
  private readonly cache: RedisClient = this.redisService.db;

  constructor(
    private readonly userService: UserService,
    private readonly loginSessionService: LoginSessionService,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  async authentication(payload: IJwtPayload, req?: Request): Promise<UserEntity> {
    const { sub, uav, jti } = payload;

    const queryBuilder = this.userService.repository.createQueryBuilder('user').where({
      email: sub,
      // isVerified: true,
      status: UserStatus.ACTIVE,
    });

    const user = await queryBuilder
      .cache(this.userService.getKeyCacheOne(sub), config.CACHE_LONG_TIMEOUT)
      .getOne();

    !user && this.userService.delCacheOne(sub);

    const session = await this.loginSessionService
      .getQueryBuilder()
      .leftJoinAndSelect('login_session.user', 'user')
      .where({
        id: jti,
        user: {
          email: sub,
        },
      })
      .cache(
        this.loginSessionService.getKeyCacheOne([sub, jti].join(':')),
        config.CACHE_LONG_TIMEOUT,
      )
      .getOne();

    if (!user || uav !== session?.authVersion)
      throw new HttpExc.Unauthorized({ errorCode: 'JWT.TOKEN_EXPIRED' });
    user.jwt = payload;

    return user;
  }

  async authRefreshToken(payload: IJwtPayload): Promise<LoginSessionEntity> {
    const { sub, uav, jti } = payload;

    const session = await this.loginSessionService.getOne(
      {
        where: {
          id: jti,
          user: {
            email: sub,
            status: UserStatus.ACTIVE,
          },
        },
        relations: ['user'],
      },
      {
        skipThrow: true,
      },
    );
    if (!session || uav !== session.authVersion)
      throw new HttpExc.Unauthorized({ errorCode: 'JWT.REFRESH_TOKEN_EXPIRED' });

    return session;
  }

  createAccessToken(user: UserEntity, jti: number): string {
    const payload: IJwtPayload = {
      jti,
      sub: user.email,
      uav: user.authVersion,
    };

    return this.jwtService.sign(payload);
  }

  createRefreshToken(user: UserEntity, jti: number, uav: number): string {
    const payload: IJwtPayload = {
      jti,
      uav,
      sub: user.email,
    };
    const jwtOpts = {
      secret: config.REFRESH_SECRET,
      expiresIn: config.REFRESH_TOKEN_EXP,
    };
    return this.jwtService.sign(payload, jwtOpts);
  }

  verifyRefreshToken(refreshToken: string): IJwtPayload {
    const jwtOpts = {
      secret: config.REFRESH_SECRET,
      expiresIn: config.REFRESH_TOKEN_EXP,
    };
    return this.jwtService.verify(refreshToken, jwtOpts);
  }
}
