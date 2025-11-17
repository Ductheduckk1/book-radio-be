import { Module } from '@nestjs/common';

import { AlbumsModule } from '@modules/albums/albums.module';
import { ArtistsModule } from '@modules/artists/artists.module';
import { BooksModule } from '@modules/books/books.module';
import { ReadingHistoryModule } from '@modules/reading_history/reading_history.module';

import { HomeController } from './controllers/home.controller';

@Module({
  imports: [ReadingHistoryModule, BooksModule, ArtistsModule, AlbumsModule],
  controllers: [HomeController],
  providers: [],
  exports: [],
})
export class HomeModule {}
