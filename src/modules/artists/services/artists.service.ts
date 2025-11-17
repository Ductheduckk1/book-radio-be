import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository, SelectQueryBuilder } from 'typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import { plainToInstance } from 'class-transformer';

import { BaseCrudService, IQueryOptions } from '@base/api';
import { QuerySpecificationDto } from '@base/api/dtos';
import { LoggingService } from '@base/logging';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';

@Injectable()
export class ArtistsService extends BaseCrudService<ArtistsEntity> {
  constructor(
    @InjectRepository(ArtistsEntity)
    protected readonly repository: Repository<ArtistsEntity>,
    @InjectRepository(ArtistsEntity)
    protected readonly artistRepository: Repository<ArtistsEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(ArtistsEntity, repository, 'artists', loggingService.getLogger(ArtistsService.name));
  }

  private withFollowersInfo(qb: SelectQueryBuilder<ArtistsEntity>, currentUserId?: number) {
    return qb
      .loadRelationCountAndMap(`${this.alias}.followersCount`, `${this.alias}.followers`)
      .loadRelationIdAndMap(`${this.alias}._isFollowed`, `${this.alias}.followers`, 'af', (qb) =>
        qb.where('af.userId = :currentUserId', { currentUserId }),
      );
  }

  protected setFilter(
    queryBuilder: SelectQueryBuilder<ArtistsEntity>,
    queryDto: QuerySpecificationDto,
  ): SelectQueryBuilder<ArtistsEntity> {
    const filters = queryDto.filter || {};

    if (filters.isFollowed && filters.userId) {
      queryBuilder.innerJoin(`${this.alias}.followers`, 'af', 'af.userId = :userId', {
        userId: filters.userId,
      });
    }

    return queryBuilder;
  }

  protected async actionPreList(
    queryBuilder: SelectQueryBuilder<ArtistsEntity>,
    queryDto?: QuerySpecificationDto,
    opts?: IQueryOptions,
  ): Promise<SelectQueryBuilder<ArtistsEntity>> {
    this.logger.info('Preparing query for artists list with queryDto:', queryDto);
    return this.withFollowersInfo(queryBuilder, opts?.user.id);
  }

  async getOne(findOption: FindOneOptions<ArtistsEntity>, opts?: IQueryOptions) {
    const qb = this.repository.createQueryBuilder(this.alias);

    qb.where(findOption.where as any);

    this.withFollowersInfo(qb, opts?.user.id);

    const record = await qb.getOne();
    return this.recordOrNotFound(record, opts);
  }

  public async preSoftDelete(
    where: FindOptionsWhere<ArtistsEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }

  async getPopularArtists(userId: number, limit = 20) {
    const qb = this.repository
      .createQueryBuilder('artist')
      .leftJoin('artist.books', 'book')
      .leftJoin('reading_history', 'lh', 'lh.book_id = book.id AND lh.deleted_at IS NULL')
      .leftJoin('artist_followers', 'af', 'af.artistId = artist.id AND af.userId = :userId', {
        userId,
      })
      .where('artist.deleted_at IS NULL')
      .groupBy('artist.id, af.id')
      .addSelect('COUNT(lh.id)', 'playCount')
      .addSelect('CASE WHEN af.id IS NOT NULL THEN true ELSE false END', 'isFollowed')
      .orderBy('COUNT(lh.id)', 'DESC')
      .addOrderBy('artist.id', 'ASC')
      .limit(limit);

    const { entities, raw } = await qb.getRawAndEntities();

    return plainToInstance(ArtistsEntity, entities).map((artist, index) => ({
      ...artist,
      playCount: Number(raw[index].playCount),
      isFollowed: raw[index].isFollowed === true || raw[index].isFollowed === 'true',
    }));
  }
}
