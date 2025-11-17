import { Column, Entity, Index } from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import bcrypt from 'bcryptjs';

import { ApiHideProperty } from '@base/swagger';
import { Role } from '@base/authorization';
import { BaseUserEntity } from '@base/model/model-user.entity';
import { generateImage } from '@base/util/url.util';
import { EnumColumn } from '@base/model/model.decorator';

import { IJwtPayload } from '@modules/auth/interfaces/jwt.interface';
import { AUTH_VERSION_DIV } from '@modules/users/constants/user.constant';
import { Gender, UserStatus } from '@modules/users/enums/user.enum';

import { config } from '@config';

const UNIQUE_CONDITION = `"status" <> ${UserStatus.DELETED}`;
@Index(['email'], { where: UNIQUE_CONDITION })
@Entity('user')
export class UserEntity extends BaseUserEntity {
  @Column({ nullable: true })
  fullName: string;

  @ApiHideProperty()
  @Exclude()
  @Column({ nullable: true })
  password?: string;

  @Column({ nullable: false })
  email: string;

  @EnumColumn({ enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @EnumColumn({ enum: Role, default: Role.USER })
  role: Role;

  @Column({ nullable: true })
  avatar?: string;

  @Expose()
  get avatarUrl() {
    return generateImage({
      name: this.getUserName(),
      filePath: this.avatar,
    });
  }

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'int', nullable: true, default: 1 })
  authVersion: number;

  @ApiHideProperty()
  jwt?: Partial<IJwtPayload>;

  @Column({ type: 'date', nullable: true })
  dateOfBirth?: Date;

  @EnumColumn({ enum: Gender, nullable: true })
  gender?: Gender;

  refreshAuthVersion(willSave: boolean = false) {
    this.authVersion = new Date().getTime() % AUTH_VERSION_DIV;
    return willSave ? this.save() : 0;
  }

  setPassword(password: string) {
    this.password = bcrypt.hashSync(password, config.PASSWORD_SALT);
    void this.refreshAuthVersion();
  }

  getUserName() {
    return this.fullName || this.email;
  }
}
