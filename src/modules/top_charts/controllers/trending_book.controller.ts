import { Controller, Get, Query } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { SkipAuth } from '@modules/auth';

import { TrendingBookViewService } from '../services/trending_book.service';

@ApiTagsAndBearer('Home')
@Controller('charts')
@SkipAuth()
export class TrendingBookController {
  constructor(private trendingService: TrendingBookViewService) {}

  @Get('top')
  async getTopTrending(@Query('limit') limit = 10) {
    return this.trendingService.getTopTrending(Number(limit));
  }
}
