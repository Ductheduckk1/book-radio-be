import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';

import { UserEntity } from '@modules/users/entities/user.entity';
import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';
import { JwtRefreshStrategy } from '@modules/auth/common/jwt-refresh.strategy';
import { JwtRefreshGuard } from '@modules/auth/common/jwt-refresh.guard';
import { JwtAuthService } from '@modules/auth/services/jwt.service';
import { JwtAuthStrategy } from '@modules/auth/common/jwt.strategy';
import { JwtAuthGuard } from '@modules/auth/common/jwt.guard';
import { UserService } from '@modules/auth/services/user.service';
import { LoginSessionService } from '@modules/auth/services/login-session.service';

import { ConfigService } from '@config';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, LoginSessionEntity]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    PassportModule.register({ defaultStrategy: 'jwt-refresh-token' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        ({
          secret: config.ACCESS_SECRET,
          signOptions: { expiresIn: config.ACCESS_TOKEN_EXP },
        } as JwtModuleOptions),
    }),
  ],
  providers: [
    JwtAuthService,
    JwtAuthStrategy,
    JwtRefreshStrategy,
    JwtAuthGuard,
    JwtRefreshGuard,

    UserService,
    LoginSessionService,
  ],
  exports: [JwtAuthService, UserService, LoginSessionService],
})
export class JwtAuthModule {}
