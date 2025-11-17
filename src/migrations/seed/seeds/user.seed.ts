import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Role } from '@base/authorization';

import { UserEntity } from '@modules/users/entities/user.entity';
import { UserStatus } from '@modules/users/enums/user.enum';

const data = [
  {
    id: 1,
    fullName: 'Super Admin',
    password: '$2b$10$2c7IAvHGkFrUn2.HHDcfY.ZhInGIO8tv9g.hwTQor1as7vOJaqUDy',
    email: 'superadmin@gmail.com',
    status: UserStatus.ACTIVE,
    role: Role.SUPER_ADMIN,
    authVersion: 1,
    createdAt: '2022-02-22 22:22:22.222222 +00:00',
    updatedAt: '2022-02-22 22:22:22.222222 +00:00',
  },
];

@Injectable()
export class UserSeed {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly repository: Repository<UserEntity>,
  ) {}

  async seed() {
    const count = await this.repository.count();
    if (count) return;
    return this.repository.save(data);
  }
}
