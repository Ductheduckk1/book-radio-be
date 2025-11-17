import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as httpExc from '@base/api/exception';
import { LoggingService } from '@base/logging';

import { AlbumsEntity } from '@modules/albums/entities/albums.entity';

import { AlbumFavoritesEntity } from '../entities/album_favorites.entity';

@Injectable()
export class AlbumFavoritesService {
  constructor(
    @InjectRepository(AlbumFavoritesEntity)
    protected readonly repository: Repository<AlbumFavoritesEntity>,
    @InjectRepository(AlbumsEntity)
    protected readonly albumRepository: Repository<AlbumsEntity>,
    private readonly loggingService: LoggingService,
  ) {}

  async follow(userId: number, albumId: number) {
    const album = await this.albumRepository.findOne({ where: { id: albumId } });
    if (!album)
      throw new httpExc.NotFound({
        errorCode: 'ALBUM.NOT_FOUND',
      });

    const existing = await this.repository.findOne({ where: { userId, albumId } });
    if (existing)
      throw new httpExc.Forbidden({
        errorCode: 'ALBUM.FOLLOW_ALREADY_EXISTS',
      });

    const follow = this.repository.create({ userId, albumId });
    await this.repository.save(follow);

    return { success: true, message: 'Followed album' };
  }

  async unfollow(userId: number, albumId: number) {
    const follow = await this.repository.findOne({ where: { userId, albumId } });
    if (!follow)
      throw new httpExc.Forbidden({
        errorCode: 'ALBUM.FOLLOW_NOT_FOUND',
      });

    await this.repository.remove(follow);
    return { success: true, message: 'Unfollowed album' };
  }
}
