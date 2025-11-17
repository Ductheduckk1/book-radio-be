import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MailModule } from '@base/mail/mail.module';
import { OtpModule } from '@base/otp/otp.module';

import { AuthService } from '@modules/auth/services/auth.service';
import { AuthController, AuthPublicController } from '@modules/auth/controllers/auth.controller';
import { JwtAuthModule } from '@modules/auth/jwt.module';
import {
  EmailUserExistValidator,
  RegisteringUserExistValidator,
} from '@modules/users/validators/user-exist.validator';
import { UserEntity } from '@modules/users/entities/user.entity';

import { ConfigModule } from '@config';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    JwtAuthModule,
    ConfigModule,
    // FirebaseModule,
    MailModule,
    OtpModule,
  ],
  providers: [AuthService, RegisteringUserExistValidator, EmailUserExistValidator],
  controllers: [AuthController, AuthPublicController],
})
export class AuthModule {}
