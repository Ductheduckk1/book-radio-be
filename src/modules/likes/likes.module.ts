import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { LikesController } from './controllers/likes';
import { LikesEntity } from './entities/likes.entity';
import { LikesService } from './services/likes.service';

@Module({
  imports: [TypeOrmModule.forFeature([LikesEntity, BooksEntity])],
  controllers: [LikesController],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}
