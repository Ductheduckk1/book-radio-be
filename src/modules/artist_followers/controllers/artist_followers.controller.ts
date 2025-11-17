import { Controller, Delete, Param, Post, Req } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { ArtistFollowersService } from '../services/artist_followers.service';

@ApiTagsAndBearer('ArtistFollowers')
@Controller('artist_followers')
export class ArtistFollowersController {
  constructor(private readonly service: ArtistFollowersService) {}

  @Post(':id/follow')
  async follow(@Param('id') artistId: number, @Req() req) {
    return this.service.follow(req.user.id, +artistId);
  }

  @Delete(':id/follow')
  async unfollow(@Param('id') artistId: number, @Req() req) {
    return this.service.unfollow(req.user.id, +artistId);
  }
}
