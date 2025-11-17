import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LikesModule } from '@modules/likes/likes.module';

import { AlbumsEntity } from './entities/albums.entity';
import { AlbumsController, AlbumsPublicController } from './controllers/albums.controller';
import { AlbumsService } from './services/albums.service';

@Module({
  imports: [TypeOrmModule.forFeature([AlbumsEntity]), LikesModule],
  controllers: [AlbumsPublicController, AlbumsController],
  providers: [AlbumsService],
  exports: [AlbumsService],
})
export class AlbumsModule {}
