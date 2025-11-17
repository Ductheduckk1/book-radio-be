import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GenresEntity } from './entities/genres.entity';
import { GenresController, GenresPublicController } from './controllers/genres.controller';
import { GenresService } from './services/genres.service';

@Module({
  imports: [TypeOrmModule.forFeature([GenresEntity])],
  controllers: [GenresPublicController, GenresController],
  providers: [GenresService],
  exports: [],
})
export class GenresModule {}
