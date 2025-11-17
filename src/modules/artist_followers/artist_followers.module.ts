import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';

import { ArtistFollowersController } from './controllers/artist_followers.controller';
import { ArtistFollowersEntity } from './entities/artist_followers.entity';
import { ArtistFollowersService } from './services/artist_followers.service';

@Module({
  imports: [TypeOrmModule.forFeature([ArtistFollowersEntity, ArtistsEntity])],
  controllers: [ArtistFollowersController],
  providers: [ArtistFollowersService],
  exports: [],
})
export class ArtistFollowersModule {}
