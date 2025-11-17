import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiHideProperty } from '@nestjs/swagger';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { UserEntity } from '@modules/users/entities/user.entity';

@Entity('payments')
export class PaymentsEntity extends BaseUserEntity {
  @Column({ nullable: true })
  userId: number;

  @Column({ nullable: true })
  amount: number;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  method: string;

  @ApiHideProperty()
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  user: UserEntity;
}
