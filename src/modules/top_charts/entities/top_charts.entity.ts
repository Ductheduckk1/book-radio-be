import { Column, Entity } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

@Entity('top_charts')
export class TopChartsEntity extends BaseUserEntity {
  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  region: string;
}
