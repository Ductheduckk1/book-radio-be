import { ApiHideProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Transform } from 'class-transformer';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';
import { GenresEntity } from '@modules/genres/entities/genres.entity';
import { AlbumFavoritesEntity } from '@modules/album_favorites/entities/album_favorites.entity';
import { BooksEntity } from '@modules/books/entities/books.entity';

import { config } from '@config';

@Entity('albums')
export class AlbumsEntity extends BaseUserEntity {
  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  artistId: number;

  // @ApiHideProperty()
  @ManyToOne(() => ArtistsEntity)
  @JoinColumn()
  artist: ArtistsEntity;

  @Column({ nullable: true })
  releaseDate: Date;

  @Transform(({ value }) => {
    if (!value) return null;
    if (value.startsWith('http')) return value;
    return `${config.HOST}/uploads/${value}`;
  })
  @Column({ nullable: true })
  coverUrl: string;

  @Column({ nullable: true })
  genreId: number;

  @OneToMany(() => BooksEntity, (book) => book.album)
  books: BooksEntity[];

  @ApiHideProperty()
  @ManyToOne(() => GenresEntity)
  @JoinColumn()
  genre: GenresEntity;

  @ApiHideProperty()
  @OneToMany(() => AlbumFavoritesEntity, (fav) => fav.album)
  favoritedBy: AlbumFavoritesEntity[];

  likeCount?: number;
  totalDuration?: number;
}
