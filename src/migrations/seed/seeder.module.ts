import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserSeed } from '@migrations/seed/seeds/user.seed';
import { SeederService } from '@migrations/seed/seeder.service';

import { UserEntity } from '@modules/users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [],
  providers: [SeederService, UserSeed],
  exports: [],
})
export class SeederModule {
  constructor(readonly seeder: SeederService) {
    seeder
      .seed()
      .then((result) => result)
      .catch((e) => {
        throw e;
      });
  }
}
