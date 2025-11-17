import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { ReadingHistoryEntity } from './entities/reading_history.entity';
import { ReadingHistoryController } from './controllers/reading_history.controller';
import { ReadingHistoryService } from './services/reading_history.service';
import { ReadingProgressModule } from '@modules/reading_progress/reading_progress.module';

@Module({
  imports: [TypeOrmModule.forFeature([ReadingHistoryEntity, BooksEntity]), ReadingProgressModule],
  controllers: [ReadingHistoryController],
  providers: [ReadingHistoryService],
  exports: [ReadingHistoryService],
})
export class ReadingHistoryModule {}
