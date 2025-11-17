import { Column, Entity, ManyToOne } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { ArtistsEntity } from '@modules/artists/entities/artists.entity';

@Entity('artist_followers')
export class ArtistFollowersEntity extends BaseUserEntity {
  @Column()
  userId: number;

  @Column()
  artistId: number;

  @ManyToOne(() => ArtistsEntity, (artist) => artist.followers, {
    onDelete: 'CASCADE',
  })
  artist: ArtistsEntity;
}
