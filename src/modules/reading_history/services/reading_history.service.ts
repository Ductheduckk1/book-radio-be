import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import * as httpExc from '@base/api/exception';
import { BaseCrudService } from '@base/api';
import { LoggingService } from '@base/logging';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { ReadingHistoryEntity } from '../entities/reading_history.entity';
import { ReadingProgressEntity } from '@modules/reading_progress/entities/reading_progress.entity';
import { CreateReadingProgressDto } from '@modules/reading_progress/dtos/reading_progress.dto';
import { ReadingProgressService } from '@modules/reading_progress/services/reading_progress.service';

@Injectable()
export class ReadingHistoryService extends BaseCrudService<ReadingHistoryEntity> {
  constructor(
    @InjectRepository(ReadingHistoryEntity)
    protected readonly repository: Repository<ReadingHistoryEntity>,

    @InjectRepository(BooksEntity)
    protected readonly bookRepository: Repository<BooksEntity>,

    private readonly loggingService: LoggingService,
    private readonly readingProgressService: ReadingProgressService,

    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    super(
      ReadingHistoryEntity,
      repository,
      'readingHistory',
      loggingService.getLogger(ReadingHistoryService.name),
    );
  }

  /**
   * Lấy sách được đọc nhiều nhất trong 30 ngày gần đây
   */
  async getFrequentlyReadBooks(userId: number, limit: number = 20): Promise<any[]> {
    const qb = this.dataSource
      .getRepository(ReadingHistoryEntity)
      .createQueryBuilder('rh')
      .leftJoin('rh.book', 'book')
      .leftJoin('book.artists', 'artist')
      // join thêm progress (chỉ lấy của user này)
      .leftJoin(
        ReadingProgressEntity,
        'rp',
        'rp.bookId = book.id AND rp.createdById = :userId',
        { userId }
      )
      .where('rh.userId = :userId', { userId })
      .andWhere("rh.createdAt >= NOW() - INTERVAL '30 days'")
      .select([
        'book.id AS book_id',
        'book.title AS book_title',
        'book.cover_url AS book_cover_url',
        'book.duration AS book_duration',
        'artist.id AS artist_id',
        'artist.name AS artist_name',
        'COUNT(*) AS read_count',
        'MAX(rh.createdAt) AS last_read_at',
        'rp.chapterId AS progress_chapter_id',
        'rp.progressPercent AS progress_percent',
      ])
      .groupBy('book.id')
      .addGroupBy('artist.id')
      .addGroupBy('rp.chapterId')
      .addGroupBy('rp.progressPercent')
      .orderBy('read_count', 'DESC')
      .addOrderBy('last_read_at', 'DESC')
      .limit(limit);

    const result = await qb.getRawMany();

    return result.map((row) => ({
      id: row.book_id,
      title: row.book_title,
      coverUrl: row.book_cover_url,
      duration: row.book_duration,
      readCount: Number(row.read_count),
      lastReadAt: row.last_read_at,
      artist: {
        id: row.artist_id,
        name: row.artist_name,
      },
      progress: row.progress_percent
        ? {
            chapterId: row.progress_chapter_id,
            percent: Number(row.progress_percent),
          }
        : null,
    }));
  }

  /**
   * Lấy sách vừa đọc gần đây
   */
  async getRecentlyReadBooks(userId: number, limit: number = 10): Promise<BooksEntity[]> {
    const qb = this.repository
      .createQueryBuilder('rh')
      .leftJoin('rh.book', 'book')
      .where('rh.userId = :userId', { userId })
      .andWhere('rh.createdAt IS NOT NULL')
      .select([
        'book.id AS book_id',
        'book.title AS book_title',
        'book.cover_url AS book_cover_url',
        'MAX(rh.createdAt) AS last_read_at',
      ])
      .groupBy('book.id')
      .orderBy('last_read_at', 'DESC')
      .limit(limit);

    const result = await qb.getRawMany();

    const ret = result.map((row) => ({
      id: row.book_id,
      title: row.book_title,
      coverUrl: row.book_cover_url,
      lastReadAt: row.last_read_at,
    }));

    return plainToInstance(BooksEntity, ret);
  }

  /**
   * Thêm lịch sử đọc sách
   */
  async addRead(userId: number, createRequest: CreateReadingProgressDto) {
    const book = await this.bookRepository.findOne({ where: { id: createRequest.bookId } });
    if (!book) {
      throw new httpExc.NotFound({
        errorCode: 'BOOK.NOT_FOUND',
      });
    }
    const history = this.repository.create({ userId, bookId: createRequest.bookId });
    await this.repository.save(history);

    return this.readingProgressService.updateProgress(createRequest, userId);
  }
}
