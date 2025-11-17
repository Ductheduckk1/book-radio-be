import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as httpExc from '@base/api/exception';
import { LoggingService } from '@base/logging';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';

import { ArtistFollowersEntity } from '../entities/artist_followers.entity';

@Injectable()
export class ArtistFollowersService {
  constructor(
    @InjectRepository(ArtistFollowersEntity)
    protected readonly repository: Repository<ArtistFollowersEntity>,
    @InjectRepository(ArtistsEntity)
    protected readonly artistRepository: Repository<ArtistsEntity>,
    private readonly loggingService: LoggingService,
  ) {}

  async follow(userId: number, artistId: number) {
    const artist = await this.artistRepository.findOne({ where: { id: artistId } });
    if (!artist)
      throw new httpExc.NotFound({
        errorCode: 'ARTIST.NOT_FOUND',
      });

    const existing = await this.repository.findOne({ where: { userId, artistId } });
    if (existing)
      throw new httpExc.Forbidden({
        errorCode: 'ARTIST.FOLLOW_ALREADY_EXISTS',
      });

    const follow = this.repository.create({ userId, artistId });
    await this.repository.save(follow);

    return { success: true, message: 'Followed artist' };
  }

  async unfollow(userId: number, artistId: number) {
    const follow = await this.repository.findOne({ where: { userId, artistId } });
    if (!follow)
      throw new httpExc.Forbidden({
        errorCode: 'ARTIST.FOLLOW_NOT_FOUND',
      });

    await this.repository.remove(follow);
    return { success: true, message: 'Unfollowed artist' };
  }
}
