import { Injectable } from '@nestjs/common';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import { plainToInstance } from 'class-transformer';

import { BaseCrudService, IQueryOptions, PaginatedResult } from '@base/api';
import { LoggingService } from '@base/logging';
import { PaginationSpecificationDto, QuerySpecificationDto } from '@base/api/dtos';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';
import { ArtistFollowersEntity } from '@modules/artist_followers/entities/artist_followers.entity';

import { config } from '@config';

import { BooksEntity } from '../entities/books.entity';
import { CreateBookDto } from '../dtos/books.dto';
import { ReadingProgressEntity } from '@modules/reading_progress/entities/reading_progress.entity';
import { LikesEntity } from '@modules/likes/entities/likes.entity';

@Injectable()
export class BooksService extends BaseCrudService<BooksEntity> {
  constructor(
    @InjectRepository(BooksEntity)
    protected readonly repository: Repository<BooksEntity>,
    @InjectRepository(ArtistsEntity)
    protected readonly artistRepository: Repository<ArtistsEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(BooksEntity, repository, 'books', loggingService.getLogger(BooksService.name));
  }

  protected async actionPreList(
    queryBuilder: SelectQueryBuilder<BooksEntity>,
    queryDto?: QuerySpecificationDto,
    opts?: IQueryOptions,
  ): Promise<SelectQueryBuilder<BooksEntity>> {
    return queryBuilder
      .leftJoin(`${this.alias}.album`, 'album')
      .addSelect(['album.id', 'album.title']);
  }

  protected async actionPreCreateOrUpdate<T>(
    dto: T,
    oldRecord: BooksEntity,
    options?: IQueryOptions,
  ): Promise<T> {
    const bookDto = dto as CreateBookDto;

    if (bookDto.artistIds && bookDto.artistIds.length) {
      const artists = await this.artistRepository.find({
        where: {
          id: In(bookDto.artistIds),
        },
      });
      (bookDto as any).artists = artists;
      delete (bookDto as any).artistIds;
    }

    return bookDto as T;
  }

  public async preSoftDelete(
    where: FindOptionsWhere<BooksEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }

  async getRecommendedBooksFromRecentListening(
    userId: number,
    limit: number = 5,
  ): Promise<BooksEntity[]> {
    const recentArtistsSubQuery = this.repository
      .createQueryBuilder('t')
      .innerJoin('reading_history', 'lh', 'lh.book_id = t.id')
      .innerJoin('book_artists', 'ta', 'ta.books_id = t.id')
      .select('ta.artists_id', 'artistId')
      .addSelect('COUNT(*)', 'count')
      .where('lh.user_id = :userId', { userId })
      .andWhere("lh.created_at >= NOW() - INTERVAL '14 days'")
      .groupBy('ta.artists_id')
      .orderBy('count', 'DESC')
      .limit(limit);

    const recentArtistIds = (await recentArtistsSubQuery.getRawMany()).map((r) => r.artistId);

    if (!recentArtistIds.length) return [];

    return this.repository
      .createQueryBuilder('book')
      .innerJoin('book.artists', 'artist')
      .leftJoin('reading_history', 'lh', 'lh.book_id = book.id AND lh.user_id = :userId', {
        userId,
      })
      .where('artist.id IN (:...artistIds)', { artistIds: recentArtistIds })
      .andWhere('lh.id IS NULL') // loại trừ bài user đã nghe
      .orderBy('RANDOM()') // hoặc release_date DESC nếu muốn
      .limit(20)
      .getMany();
  }

  async getNewestBooks(limit = 20) {
    return this.repository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.album', 'album')
      .leftJoinAndSelect('book.artists', 'artist')
      .where('book.deleted_at IS NULL')
      .orderBy('book.created_at', 'DESC')
      .limit(limit)
      .getMany();
  }

  async getBooksByArtist(
    artistId: number,
    page: PaginationSpecificationDto,
  ): Promise<PaginatedResult<BooksEntity>> {
    const qb = this.repository
      .createQueryBuilder('book')
      .leftJoin('book.artists', 'artist')
      .where('artist.id = :artistId', { artistId })
      .andWhere('book.deleted_at IS NULL')
      .orderBy('book.created_at', 'DESC');

    const totalItems = await qb.getCount();
    const data = await qb
      .offset((page.pageNumber - 1) * page.pageSize)
      .limit(page.pageSize)
      .getMany();

    return new PaginatedResult(
      data,
      { pageNumber: page.pageNumber, pageSize: page.pageSize },
      { totalItems },
    );
  }


  async getOneWithStats(id: number, userId: number) {
    const result = await this.repository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.artists', 'artist')
      // playCount
      .leftJoin(
        (qb) =>
          qb
            .select('lh.book_id', 'book_id')
            .addSelect('COUNT(lh.id)', 'play_count')
            .from('reading_history', 'lh')
            .where('lh.deleted_at IS NULL')
            .groupBy('lh.book_id'),
        'plays',
        'plays.book_id = book.id',
      )
      // likeCount
      .leftJoin(
        (qb) =>
          qb
            .select('tl.book_id', 'book_id')
            .addSelect('COUNT(tl.id)', 'like_count')
            .from(LikesEntity, 'tl')
            .where('tl.deleted_at IS NULL')
            .groupBy('tl.book_id'),
        'likes',
        'likes.book_id = book.id',
      )
      .addSelect('plays.play_count', 'play_count')
      .addSelect('likes.like_count', 'like_count')
      .addSelect((qb) => {
        return qb
          .select('COUNT(1) > 0', 'liked')
          .from(LikesEntity, 'ul')
          .where('ul.bookId = book.id')
          .andWhere('ul.userId = :userId', { userId });
      }, 'liked')
      .where('book.id = :id', { id })
      .andWhere('book.deleted_at IS NULL')
      .getRawOne();

    if (!result) return null;

    const { play_count, like_count, liked, ...bookRaw } = result;

    return plainToInstance(BooksEntity, {
      ...bookRaw,
      playCount: parseInt(play_count ?? '0', 10),
      likeCount: parseInt(like_count ?? '0', 10),
      liked: !!liked,
    });

  }

  async getNextBook(id: number) {
    const result = await this.repository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.artists', 'artist')
      // Lấy playCount từ reading_history
      .leftJoin(
        (qb) =>
          qb
            .select('lh.book_id', 'book_id')
            .addSelect('COUNT(lh.id)', 'play_count')
            .from('reading_history', 'lh')
            .groupBy('lh.book_id'),
        'plays',
        'plays.book_id = book.id',
      )
      // Lấy likeCount từ likes
      .leftJoin(
        (qb) =>
          qb
            .select('tl.book_id', 'book_id')
            .addSelect('COUNT(tl.id)', 'like_count')
            .from('likes', 'tl')
            .groupBy('tl.book_id'),
        'likes',
        'likes.book_id = book.id',
      )
      .where('book.id != :id', { id }) // loại trừ chính mình
      .select([
        'book', // lấy toàn bộ cột của book
        'artist',
        'plays.play_count',
        'likes.like_count',
      ])
      .orderBy('RANDOM()') // for small dataset
      .limit(1) // chỉ lấy 1 bản ghi
      .getRawAndEntities();

    if (!result.entities.length) return null;

    const book = result.entities[0];
    const raw = result.raw[0];
    return plainToInstance(BooksEntity, {
      ...book,
      playCount: parseInt(raw.play_count ?? '0', 10),
      likeCount: parseInt(raw.like_count ?? '0', 10),
    });
  }

  async getBooksBySameAuthor(
    bookId: number,
    page: PaginationSpecificationDto,
  ): Promise<PaginatedResult<BooksEntity>> {
    const { pageSize = 10, pageNumber = 1 } = page;

    // Lấy book để biết artist liên quan
    const book = await this.repository.findOne({
      where: { id: bookId },
      relations: ['artists'],
    });
    if (!book) {
      return new PaginatedResult([], { pageNumber, pageSize }, { totalItems: 0 });
    }

    const artistIds = book.artists.map((a) => a.id);
    if (!artistIds.length) {
      return new PaginatedResult([], { pageNumber, pageSize }, { totalItems: 0 });
    }

    // Query tất cả sách cùng tác giả, loại trừ chính nó
    const [books, totalItems] = await this.repository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.artists', 'artist')
      .where('artist.id IN (:...artistIds)', { artistIds })
      .andWhere('book.id != :bookId', { bookId })
      .andWhere('book.deletedAt IS NULL')
      .take(pageSize)
      .skip((pageNumber - 1) * pageSize)
      .getManyAndCount();

    return new PaginatedResult(books, { pageNumber, pageSize }, { totalItems });
  }

  async getBooksFromFavoriteArtists(userId: number, limit = 10) {
    return this.repository
      .createQueryBuilder('book')
      .innerJoin('book.artists', 'artist')
      .innerJoin(ArtistFollowersEntity, 'f', 'f.artistId = artist.id AND f.userId = :userId', {
        userId,
      })
      .leftJoinAndSelect('book.artists', 'artists')
      .orderBy('book.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  async getBooksByGenres(
    genreIds: number[],
    { pageNumber = 1, pageSize = 10 }: PaginationSpecificationDto,
  ): Promise<BooksEntity[]> {
    return this.repository
      .createQueryBuilder('book')
      .innerJoin('book.genres', 'genre')
      .where('genre.id IN (:...genreIds)', { genreIds })
      .leftJoinAndSelect('book.artists', 'artists')
      .orderBy('book.createdAt', 'DESC')
      .skip((pageNumber - 1) * pageSize)
      .take(pageSize)
      .getMany();
  }

  async getLikedBooks(userId: number, page: PaginationSpecificationDto) {
    const { pageNumber = 1, pageSize = 10 } = page;
    const qb = this.repository
      .createQueryBuilder('book')
      .innerJoin('likes', 'like', 'like.bookId = book.id')
      .where('like.userId = :userId', { userId })
      .leftJoinAndSelect('book.artists', 'artist')
      .orderBy('book.createdAt', 'DESC')
      .skip((pageNumber - 1) * pageSize)
      .take(pageSize)
    const [books, totalItems] = await qb.getManyAndCount();
    return new PaginatedResult(
      books,
      { pageNumber, pageSize },
      { totalItems },
    );
  }

  async getMostLikedBooks(
    { pageNumber = 1, pageSize = 10 }: PaginationSpecificationDto,
  ) {
    return this.repository
      .createQueryBuilder('book')
      .leftJoin('likes', 'like', 'like.bookId = book.id')
      .leftJoinAndSelect('book.artists', 'artist')
      .addSelect('COUNT(like.id)', 'likeCount')
      .groupBy('book.id')
      .addGroupBy('artist.id')
      .orderBy('COUNT(like.id)', 'DESC')
      .limit(pageSize)
      .offset((pageNumber - 1) * pageSize)
      .getMany();
  }

  protected async prepareFindAllQuery(
    queryDto: QuerySpecificationDto,
    opts?: IQueryOptions,
  ) {
    const qb = await super.prepareFindAllQuery(queryDto, opts);

    qb.leftJoinAndSelect('books.artists', 'artist');

    return qb;
  }

  async getReadingHistory(
    userId: number,
    page: PaginationSpecificationDto,
  ) {
    const qb = this.repository
      .createQueryBuilder('book')
      .innerJoin('book.readingHistories', 'history', 'history.userId = :userId', { userId })
      .leftJoinAndSelect('book.artists', 'artist')
      .addSelect('history.readAt', 'history_read_at')
      .orderBy('history.readAt', 'DESC');

    qb.skip((page.pageNumber - 1) * page.pageSize)
      .take(page.pageSize);

    const [books, total] = await qb.getManyAndCount();

    return new PaginatedResult(books, page, { totalItems: total });
  }

  async getContinueReading(userId: number, page: PaginationSpecificationDto) {
    const pageNumber = page?.pageNumber ?? 1;
    const pageSize = page?.pageSize ?? 20;

    const qb = this.repository
      .createQueryBuilder('book')
      .innerJoin(ReadingProgressEntity, 'progress', 'progress.bookId = book.id AND progress.createdById = :userId', { userId })
      .leftJoinAndSelect('book.artists', 'artist')
      .where('progress.progressPercent < 100')
      .addSelect('progress.progressPercent', 'progress_percent')
      .addSelect('progress.updatedAt', 'progress_updated_at')
      .orderBy('progress.updatedAt', 'DESC')
      .skip((pageNumber - 1) * pageSize)
      .take(pageSize);

    const { entities, raw } = await qb.getRawAndEntities();

    const data = entities.map((book, idx) => {
      const row = raw[idx];
      return {
        ...book,
        progressPercent: Number(row.progress_percent),
        progressUpdatedAt: row.progress_updated_at,
      };
    });

    return new PaginatedResult(data, page, { totalItems: data.length });
  }
}
