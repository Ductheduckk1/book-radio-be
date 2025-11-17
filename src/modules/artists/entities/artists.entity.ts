import { ApiHideProperty } from '@nestjs/swagger';
import { Column, Entity, ManyToMany, OneToMany } from 'typeorm';
import { Exclude, Expose, Transform } from 'class-transformer';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { ArtistFollowersEntity } from '@modules/artist_followers/entities/artist_followers.entity';
import { BooksEntity } from '@modules/books/entities/books.entity';

import { config } from '@config';

@Entity('artists')
export class ArtistsEntity extends BaseUserEntity {
  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  bio: string;

  @Transform(({ value }) => {
    if (!value) return null;
    if (value.startsWith('http')) return value;
    return `${config.HOST}/uploads/${value}`;
  })
  @Column({ nullable: true })
  avatarUrl: string;

  @ManyToMany(() => BooksEntity, (book) => book.artists, {
    onDelete: 'CASCADE',
  })
  books: BooksEntity[];

  @ApiHideProperty()
  @OneToMany(() => ArtistFollowersEntity, (follower) => follower.artist, {
    onDelete: 'CASCADE',
  })
  followers: ArtistFollowersEntity[];

  followersCount?: number;

  @Exclude()
  _isFollowed?: number[];

  @Expose()
  get isFollowed(): boolean {
    return !!this._isFollowed?.length;
  }
}
