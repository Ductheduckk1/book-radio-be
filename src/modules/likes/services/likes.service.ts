import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as httpExc from '@base/api/exception';
import { LoggingService } from '@base/logging';

import { BooksEntity } from '@modules/books/entities/books.entity';

import { LikesEntity } from '../entities/likes.entity';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(LikesEntity)
    protected readonly repository: Repository<LikesEntity>,
    @InjectRepository(BooksEntity)
    protected readonly bookRepo: Repository<BooksEntity>,
    private readonly loggingService: LoggingService,
  ) {}

  async addLikes(userId: number, bookId: number) {
    const book = await this.bookRepo.findOne({ where: { id: bookId } });
    if (!book)
      throw new httpExc.NotFound({
        errorCode: 'BOOK.NOT_FOUND',
      });

    const existing = await this.repository.findOne({ where: { userId, bookId } });
    if (existing)
      throw new httpExc.Forbidden({
        errorCode: 'BOOK.LIKES_ALREADY_EXISTS',
      });

    const follow = this.repository.create({ userId, bookId });
    await this.repository.save(follow);

    return { success: true, message: 'Followed book' };
  }

  async removeLikes(userId: number, bookId: number) {
    const follow = await this.repository.findOne({ where: { userId, bookId } });
    if (!follow)
      throw new httpExc.Forbidden({
        errorCode: 'BOOK.LIKES_NOT_FOUND',
      });

    await this.repository.remove(follow);
    return { success: true, message: 'Unfollowed book' };
  }

  async countByAlbumId(albumId: number): Promise<number> {
    const { likeCount } = await this.repository
      .createQueryBuilder('l')
      .innerJoin('l.book', 't') // l.book: quan hệ likes -> book
      .where('t.albumId = :albumId', { albumId })
      .select('COUNT(l.id)', 'likeCount')
      .getRawOne<{ likeCount: string }>();

    return Number(likeCount) || 0;
  }
}
