import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ArtistsEntity } from './entities/artists.entity';
import { ArtistsService } from './services/artists.service';
import { ArtistPublicController, ArtistsController } from './controllers/artists.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ArtistsEntity])],
  controllers: [ArtistPublicController, ArtistsController],
  providers: [ArtistsService],
  exports: [ArtistsService],
})
export class ArtistsModule {}
