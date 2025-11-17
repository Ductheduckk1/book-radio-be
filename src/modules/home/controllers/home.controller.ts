import { Controller, Get, ParseArrayPipe, Query } from '@nestjs/common';

import { ApiTagsAndBearer } from '@base/swagger';

import { User, UserAuth } from '@modules/auth';
import { AlbumsService } from '@modules/albums/services/albums.service';
import { ArtistsService } from '@modules/artists/services/artists.service';
import { BooksService } from '@modules/books/services/books.service';
import { ReadingHistoryService } from '@modules/reading_history/services/reading_history.service';

import { SearchHomeDto } from '../dtos/home.dto';
import { PaginationSpecificationDto } from '@base/api/dtos';

@ApiTagsAndBearer('Home')
@Controller('home')
export class HomeController {
  constructor(
    private readonly historyService: ReadingHistoryService,
    private readonly albumService: AlbumsService,
    private readonly bookService: BooksService,
    private readonly artistService: ArtistsService,
  ) { }

  @Get('overview')
  async overview(@UserAuth() user: User) {
    const [
      recentBooks,
      recentPlaylists,
      followedAlbums,
      booksByArtist,
      popularArtists,
      booksFromFavoriteArtists,
      newestBooks,
    ] = await Promise.all([
      this.historyService.getFrequentlyReadBooks(user.id, 5),
      this.historyService.getFrequentlyReadBooks(user.id, 5),
      this.albumService.getAlbumsFromFollowedArtists(user.id),
      this.bookService.getRecommendedBooksFromRecentListening(user.id, 5),
      this.artistService.getPopularArtists(user.id, 5),
      this.bookService.getBooksFromFavoriteArtists(user.id, 10),
      this.bookService.getNewestBooks(10),
    ]);
    return {
      recentBooks,
      recentPlaylists,
      followedAlbums,
      booksByArtist,
      popularArtists,
      booksFromFavoriteArtists,
      newestBooks
    };
  }

  @Get('recent-books')
  async books(@UserAuth() user: User) {
    return this.historyService.getFrequentlyReadBooks(user.id);
  }

  @Get('recent-playlists')
  async playlists(@UserAuth() user: User) {
    return this.historyService.getRecentlyReadBooks(user.id);
  }

  @Get('followed-albums')
  async followedAlbums(@UserAuth() user: User) {
    return this.albumService.getAlbumsFromFollowedArtists(user.id);
  }

  @Get('books-by-artist')
  async booksByArtist(@UserAuth() user: User) {
    return this.bookService.getRecommendedBooksFromRecentListening(user.id);
  }

  @Get('popular-artists')
  async popularArtists(@UserAuth() user: User) {
    return this.artistService.getPopularArtists(user.id);
  }

  @Get('search-overview')
  async searchOverview(@UserAuth() user: User) {
    const [popularBooks] = await Promise.all([
      this.bookService.getRecommendedBooksFromRecentListening(user.id),
    ]);
    return { popularBooks };
  }

  @Get('from-favorite-artists')
  async getFromFavoriteArtists(@UserAuth() user: User) {
    return this.bookService.getBooksFromFavoriteArtists(user.id, 10);
  }

  @Get('books/by-genres')
  async getBooksByGenres(
    @Query('genreIds', new ParseArrayPipe({ items: Number, separator: ',' })) genreIds: number[],
    @Query() query: PaginationSpecificationDto,
  ) {
    return this.bookService.getBooksByGenres(genreIds, query);
  }

  @Get('search')
  async searchHome(@Query() searchQuery: SearchHomeDto, @UserAuth() user: User) {
    const { query, pageSize, pageNumber, type } = searchQuery;

    const services = {
      book: this.bookService,
      artist: this.artistService,
    };

    if (type) {
      const service = services[type];
      const result = await service.listWithPage({
        searchFields: type === 'book' ? ['title'] : ['name'],
        sort: { createdAt: 'DESC', id: 'DESC' },
        pageSize,
        pageNumber,
        search: query,
      });
      return { [type + 's']: result };
    }

    const [books, artists] = await Promise.all([
      services.book.listWithPage({
        searchFields: ['title'],
        sort: { createdAt: 'DESC', id: 'DESC' },
        pageSize,
        pageNumber,
        search: query,
      }),
      services.artist.listWithPage({
        searchFields: ['name'],
        sort: { createdAt: 'DESC', id: 'DESC' },
        pageSize,
        pageNumber,
        search: query,
      }),
    ]);
    return { books, artists };
  }
}
