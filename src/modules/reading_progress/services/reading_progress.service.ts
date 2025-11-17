import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import * as httpExc from '@base/api/exception';
import { BaseCrudService } from '@base/api';
import { LoggingService } from '@base/logging';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { ReadingProgressEntity } from '../entities/reading_progress.entity';
import { CreateReadingProgressDto } from '../dtos/reading_progress.dto';
import { ChapterEntity } from '@modules/chapter/entities/chapter.entity';

@Injectable()
export class ReadingProgressService extends BaseCrudService<ReadingProgressEntity> {
  constructor(
    @InjectRepository(ReadingProgressEntity)
    protected readonly repository: Repository<ReadingProgressEntity>,

    @InjectRepository(BooksEntity)
    protected readonly bookRepository: Repository<BooksEntity>,

    @InjectRepository(ChapterEntity)
    protected readonly chapterRepository: Repository<ChapterEntity>,

    private readonly loggingService: LoggingService,

    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    super(
      ReadingProgressEntity,
      repository,
      'readingProgress',
      loggingService.getLogger(ReadingProgressService.name),
    );
  }

  async updateProgress(createRequest: CreateReadingProgressDto, userId: number) {
    // 1) kiểm tra tổng chương
    const totalChapters = await this.chapterRepository.countBy({ bookId: createRequest.bookId });

    console.log('totalChapters', totalChapters);

    if (totalChapters === 0) {
      throw new httpExc.BadRequest({ errorCode: 'BOOK_NO_CHAPTERS' });
    }

    // 2) kiểm tra chương hiện tại thuộc sách
    const currentChapter = await this.chapterRepository.findOne({
      where: { id: createRequest.chapterId, bookId: createRequest.bookId },
    });

    if (!currentChapter) {
      throw new httpExc.BadRequest({ errorCode: 'CHAPTER_NOT_FOUND_IN_BOOK' });
    }

    // 3) tính progress (làm tròn 2 chữ số)
    const rawPercent = (currentChapter.position / totalChapters) * 100;
    const progressPercent = Number(rawPercent.toFixed(2)); // Decimal(5,2) tương thích

    // 4) tìm record hiện tại (nếu có) — dùng createdById theo BaseUserEntity của bạn
    let progress = await this.repository.findOne({
      where: { createdById: userId, bookId: createRequest.bookId },
    });

    if (!progress) {
      // chưa có -> create
      progress = this.repository.create({
        createdById: userId,
        bookId: createRequest.bookId,
        chapterId: createRequest.chapterId,
        progressPercent,
      });
    } else {
      // đã có -> update trường cần thiết
      progress.chapterId = createRequest.chapterId;
      progress.progressPercent = progressPercent;
    }

    // 5) lưu và trả về
    return await this.repository.save(progress);
  }
}
