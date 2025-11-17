import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { RequestScopeModule } from 'nj-request-scope';

import { multerConfig } from '@base/util/multer.helper';
import { MailModule } from '@base/mail/mail.module';

import { UserEntity } from '@modules/users/entities/user.entity';
import { RegisteringUserExistValidator } from '@modules/users/validators/user-exist.validator';
import { UserSelfController } from '@modules/users/controllers/user-self.controller';
import { AdminUserController } from '@modules/users/controllers/admin-user.controller';
import {
  UserIdExistValidator,
  UserIdsExistValidator,
} from '@modules/users/validators/user-id-exist.validator';
import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';
import { UserService } from '@modules/users/services/user.service';

import { ConfigModule } from '@config';

@Module({
  imports: [
    RequestScopeModule,
    MulterModule.register(multerConfig({ storage: undefined })),
    TypeOrmModule.forFeature([UserEntity, LoginSessionEntity]),
    ConfigModule,
    MailModule,
  ],
  controllers: [UserSelfController, AdminUserController],
  providers: [
    UserService,
    RegisteringUserExistValidator,
    UserIdExistValidator,
    UserIdsExistValidator,
  ],
  exports: [UserService, UserIdExistValidator, UserIdsExistValidator],
})
export class UserModule {}
