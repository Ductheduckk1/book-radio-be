import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';

import { BooksEntity } from './entities/books.entity';
import { BookPublicController, BooksController } from './controllers/books.controller';
import { BooksService } from './services/books.service';

@Module({
  imports: [TypeOrmModule.forFeature([BooksEntity, ArtistsEntity])],
  controllers: [BookPublicController, BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
