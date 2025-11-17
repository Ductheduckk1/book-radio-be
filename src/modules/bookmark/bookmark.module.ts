import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BookmarkEntity } from './entities/bookmark.entity';
import { BookmarkController, BookmarkPublicController } from './controllers/bookmark.controller';
import { BookmarkService } from './services/bookmark.service';

@Module({
  imports: [TypeOrmModule.forFeature([BookmarkEntity])],
  controllers: [BookmarkPublicController, BookmarkController],
  providers: [BookmarkService],
  exports: [],
})
export class BookmarkModule {}
