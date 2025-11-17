import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { ReadingProgressEntity } from './entities/reading_progress.entity';
import { ReadingProgressController } from './controllers/reading_progress.controller';
import { ReadingProgressService } from './services/reading_progress.service';
import { ChapterEntity } from '@modules/chapter/entities/chapter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ReadingProgressEntity, BooksEntity, ChapterEntity])],
  controllers: [ReadingProgressController],
  providers: [ReadingProgressService],
  exports: [ReadingProgressService],
})
export class ReadingProgressModule {}
