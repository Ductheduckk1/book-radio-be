import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AlbumsEntity } from '@modules/albums/entities/albums.entity';

import { AlbumFavoritesController } from './controllers/artist_followers.controller';
import { AlbumFavoritesEntity } from './entities/album_favorites.entity';
import { AlbumFavoritesService } from './services/album_favorites.service';

@Module({
  imports: [TypeOrmModule.forFeature([AlbumFavoritesEntity, AlbumsEntity])],
  controllers: [AlbumFavoritesController],
  providers: [AlbumFavoritesService],
  exports: [],
})
export class AlbumFavoritesModule {}
