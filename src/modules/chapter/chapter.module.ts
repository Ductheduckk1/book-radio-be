import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ChapterEntity } from './entities/chapter.entity';
import { ChapterController, ChapterPublicController } from './controllers/chapter.controller';
import { ChapterService } from './services/chapter.service';

@Module({
  imports: [TypeOrmModule.forFeature([ChapterEntity])],
  controllers: [ChapterPublicController, ChapterController],
  providers: [ChapterService],
  exports: [],
})
export class ChapterModule {}
