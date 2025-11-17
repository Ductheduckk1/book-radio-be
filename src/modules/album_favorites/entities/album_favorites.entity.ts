import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { AlbumsEntity } from '@modules/albums/entities/albums.entity';
import { UserEntity } from '@modules/users/entities/user.entity';

@Entity('album_favorites')
export class AlbumFavoritesEntity extends BaseUserEntity {
  @Column()
  userId: number;

  @Column()
  albumId: number;

  @ManyToOne(() => AlbumsEntity, (album) => album.favoritedBy, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  album: AlbumsEntity;

  @ManyToOne(() => UserEntity, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  user: UserEntity;
}
