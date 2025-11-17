import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';

import { BaseCrudService, IQueryOptions } from '@base/api';
import { LoggingService } from '@base/logging';

import { LikesService } from '@modules/likes/services/likes.service';

import { AlbumsEntity } from '../entities/albums.entity';

@Injectable()
export class AlbumsService extends BaseCrudService<AlbumsEntity> {
  constructor(
    @InjectRepository(AlbumsEntity)
    protected readonly repository: Repository<AlbumsEntity>,
    private readonly loggingService: LoggingService,
    private readonly likesService: LikesService,
  ) {
    super(AlbumsEntity, repository, 'albums', loggingService.getLogger(AlbumsService.name));
  }

  public async preSoftDelete(
    where: FindOptionsWhere<AlbumsEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }

  async getWithLikeCount(id: number) {
    const record = await this.getOne({
      where: { id },
      relations: {
        books: true,
        artist: true,
      },
    });

    if (!record) return null;

    // Tính likeCount bằng SQL
    const likeCount = await this.likesService.countByAlbumId(id);

    record.likeCount = Number(likeCount) || 0;

    // Tính totalDuration dựa vào books đã load
    record.totalDuration = record.books?.reduce((sum, t) => sum + (t.duration || 0), 0);

    return record;
  }

  async getAlbumsFromFollowedArtists(userId: number): Promise<AlbumsEntity[]> {
    return this.repository
      .createQueryBuilder('album')
      .innerJoin('album.artist', 'artist')
      .innerJoin('artist_followers', 'af', 'af.artist_id = artist.id')
      .where('af.user_id = :userId', { userId })
      .andWhere('album.deleted_at IS NULL')
      .orderBy('album.releaseDate', 'DESC')
      .limit(10)
      .getMany();
  }

  async getFavoriteAlbums(userId: number) {
    return this.repository
      .createQueryBuilder('album')
      .innerJoin('album.favoritedBy', 'fav', 'fav.userId = :userId', { userId })
      .leftJoin('album.artist', 'artist')
      .addSelect(['artist.id', 'artist.name', 'artist.avatarUrl'])
      .getMany();
  }

  async getPopularAlbumsByArtist(artistId: number, limit = 10): Promise<AlbumsEntity[]> {
    return this.repository
      .createQueryBuilder('album')
      .leftJoin('album.books', 'book')
      .leftJoin('book.artists', 'artist')
      .leftJoin('reading_history', 'lh', 'lh.book_id = book.id')
      .where('artist.id = :artistId', { artistId })
      .andWhere('lh.deleted_at IS NULL')
      .groupBy('album.id')
      .addSelect('COUNT(lh.id)', 'playCount')
      .orderBy('COUNT(lh.id)', 'DESC')
      .limit(limit)
      .getMany();
  }
}
