import { Controller, Delete, Param, Post, Req } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { LikesService } from '../services/likes.service';

@ApiTagsAndBearer('Likes')
@Controller('likes')
export class LikesController {
  constructor(private readonly service: LikesService) {}

  @Post(':id')
  async follow(@Param('id') bookId: number, @Req() req) {
    return this.service.addLikes(req.user.id, +bookId);
  }

  @Delete(':id')
  async unfollow(@Param('id') bookId: number, @Req() req) {
    return this.service.removeLikes(req.user.id, +bookId);
  }
}
