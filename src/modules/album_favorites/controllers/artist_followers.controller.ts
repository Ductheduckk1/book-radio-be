import { Controller, Delete, Param, Post, Req } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { AlbumFavoritesService } from '../services/album_favorites.service';

@ApiTagsAndBearer('AlbumFavorites')
@Controller('album_favorites')
export class AlbumFavoritesController {
  constructor(private readonly service: AlbumFavoritesService) {}

  @Post(':id/follow')
  async follow(@Param('id') artistId: number, @Req() req) {
    return this.service.follow(req.user.id, +artistId);
  }

  @Delete(':id/follow')
  async unfollow(@Param('id') artistId: number, @Req() req) {
    return this.service.unfollow(req.user.id, +artistId);
  }
}
