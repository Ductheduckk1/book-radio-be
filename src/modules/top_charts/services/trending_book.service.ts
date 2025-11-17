import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LoggingService } from '@base/logging';

import { TrendingBookView } from '../entities/trending_book_view.entity';

@Injectable()
export class TrendingBookViewService {
  constructor(
    @InjectRepository(TrendingBookView)
    protected readonly repository: Repository<TrendingBookView>,
    private readonly loggingService: LoggingService,
  ) {
    // loggingService.getLogger(TrendingBookViewService.name);
  }

  async getTopTrending(limit = 10): Promise<TrendingBookView[]> {
    return this.repository
      .createQueryBuilder('tt')
      .orderBy('tt.score', 'DESC')
      .limit(limit)
      .getMany();
  }
}
