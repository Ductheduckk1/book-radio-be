import { ApiHideProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { AlbumsEntity } from '@modules/albums/entities/albums.entity';
import { ArtistsEntity } from '@modules/artists/entities/artists.entity';
import { GenresEntity } from '@modules/genres/entities/genres.entity';
import { ChapterEntity } from '@modules/chapter/entities/chapter.entity';

import { config } from '@config';
import { ReadingHistoryEntity } from '@modules/reading_history/entities/reading_history.entity';

@Entity('books')
export class BooksEntity extends BaseUserEntity {
  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  albumId: number;

  @ApiHideProperty()
  @ManyToOne(() => AlbumsEntity, (album) => album.books)
  @JoinColumn()
  album: AlbumsEntity;

  @Column({ nullable: true })
  duration: number;

  @Transform(({ value }) => {
    if (!value) return null;
    if (value.startsWith('http')) return value;
    return `${config.HOST}/uploads/${value}`;
  })
  @Column({ nullable: true })
  contentUrl: string;

  @Transform(({ value }) => {
    if (!value) return null;
    if (value.startsWith('http')) return value;
    return `${config.HOST}/uploads/${value}`;
  })
  @Column({ nullable: true })
  coverUrl: string;

  @Column({ nullable: true })
  position: number;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @ManyToMany(() => ArtistsEntity, (artist) => artist.books, {
    onDelete: 'CASCADE',
  })
  @JoinTable({ name: 'book_artists' })
  artists: ArtistsEntity[];

  @ManyToMany(() => GenresEntity, (genres) => genres.books, {
    onDelete: 'CASCADE',
  })
  genres: GenresEntity[];

  @OneToMany(() => ChapterEntity, (chapter) => chapter.book, {
    onDelete: 'CASCADE',
  })
  chapters: ChapterEntity[];
  @OneToMany(() => ReadingHistoryEntity, history => history.book)
  readingHistories: ReadingHistoryEntity[];
}
