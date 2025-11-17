import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TopChartsEntity } from './entities/top_charts.entity';
import { TrendingBookView } from './entities/trending_book_view.entity';
import { TrendingBookViewService } from './services/trending_book.service';
import { TrendingBookController } from './controllers/trending_book.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TopChartsEntity, TrendingBookView])],
  controllers: [TrendingBookController],
  providers: [TrendingBookViewService],
  exports: [],
})
export class TopChartsModule {}
