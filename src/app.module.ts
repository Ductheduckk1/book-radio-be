import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';

import { RoleGuard } from '@base/authorization';
import { CacheApiModule } from '@base/db/cache-api/cache-api.module';
import { MemcachedModule } from '@base/db/cache/memcached.module';
import { DatabaseModule } from '@base/db/pg/db.module';
import { RedisModule } from '@base/db/redis';
import { HealthModule } from '@base/health/health.module';
import { LoggingModule } from '@base/logging/logging.module';
import { MailModule } from '@base/mail/mail.module';
import { CustomThrottlerGuard } from '@base/middleware/throttler.guard';
import { QueueModule } from '@base/queue/queue.module';

import { SeederModule } from '@migrations/seed/seeder.module';

import { AlbumsModule } from '@modules/albums/albums.module';
import { ArtistFollowersModule } from '@modules/artist_followers/artist_followers.module';
import { ArtistsModule } from '@modules/artists/artists.module';
import { AttachmentModule } from '@modules/attachments/attachment.module';
import { AuthModule } from '@modules/auth/auth.module';
import { JwtAuthGuard } from '@modules/auth/common/jwt.guard';
import { JwtAuthModule } from '@modules/auth/jwt.module';
import { GenresModule } from '@modules/genres/genres.module';
import { HomeModule } from '@modules/home/home.module';
import { LikesModule } from '@modules/likes/likes.module';
import { PaymentsModule } from '@modules/payments/payments.module';
import { TopChartsModule } from '@modules/top_charts/top_charts.module';
import { UserModule } from '@modules/users/user.module';
import { AlbumFavoritesModule } from '@modules/album_favorites/album_favorites.module';
import { BooksModule } from '@modules/books/books.module';
import { ReviewsModule } from '@modules/reviews/reviews.module';
import { ReadingHistoryModule } from '@modules/reading_history/reading_history.module';

import { config, ConfigModule } from '@config';
import { ChapterModule } from '@modules/chapter/chapter.module';
import { BookmarkModule } from '@modules/bookmark/bookmark.module';
import { ReadingProgressModule } from '@modules/reading_progress/reading_progress.module';

@Module({
  imports: [
    // globalModule
    ConfigModule,
    LoggingModule,
    RedisModule,
    MemcachedModule,

    // coreModules
    DatabaseModule,
    MailModule,
    QueueModule,
    SeederModule,
    HealthModule,
    CacheApiModule,
    ThrottlerModule.forRoot(config.THROTTLER.LIMIT_CREATE),

    // appModules
    JwtAuthModule,
    AuthModule,
    UserModule,
    AttachmentModule,
    AlbumsModule,
    ArtistsModule,
    GenresModule,
    LikesModule,
    ReadingHistoryModule,
    PaymentsModule,
    TopChartsModule,
    BooksModule,
    ArtistFollowersModule,
    AlbumFavoritesModule,
    HomeModule,
    ReviewsModule,
    ChapterModule,
    BookmarkModule,
    ReadingProgressModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
  controllers: [],
})
export class AppModule {}
