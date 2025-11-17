import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';

import { BaseCrudService, IQueryOptions } from '@base/api';
import { LoggingService } from '@base/logging';

import { BookmarkEntity } from '../entities/bookmark.entity';

@Injectable()
export class BookmarkService extends BaseCrudService<BookmarkEntity> {
  constructor(
    @InjectRepository(BookmarkEntity)
    protected readonly repository: Repository<BookmarkEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(BookmarkEntity, repository, 'bookmark', loggingService.getLogger(BookmarkService.name));
  }

  public async preSoftDelete(
    where: FindOptionsWhere<BookmarkEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }

  async getByBookId(bookId: number, userId: number) {
    return this.repository
      .createQueryBuilder('bookmark')
      .innerJoin('bookmark.chapter', 'chapter')
      .where('chapter.bookId = :bookId', { bookId })
      .andWhere('bookmark.createdById = :userId', { userId }) // ⚡ lọc theo user
      .select(['bookmark'])
      .getMany();
  }
}
