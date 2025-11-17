import { ManyToOne, JoinColumn, Column } from 'typeorm';
import { ApiHideProperty } from '@nestjs/swagger';

import { BaseEntity } from '@base/model/model.entity';

import { UserEntity } from '@modules/users/entities/user.entity';

export class BaseUserEntity extends BaseEntity {
  @Column({ nullable: true })
  createdById?: number;

  @Column({ nullable: true })
  updatedById?: number;

  @Column({ nullable: true })
  deletedById?: number;

  @ApiHideProperty()
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  createdBy?: UserEntity;

  @ApiHideProperty()
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  updatedBy?: UserEntity;

  @ApiHideProperty()
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  deletedBy?: UserEntity;
}
