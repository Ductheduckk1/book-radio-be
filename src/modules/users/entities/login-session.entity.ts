import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '@base/model/model.entity';

import { UserEntity } from '@modules/users/entities/user.entity';
import { AUTH_VERSION_DIV } from '@modules/users/constants/user.constant';

@Entity('login_session')
export class LoginSessionEntity extends BaseEntity {
  @Column()
  userId: number;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn()
  user?: UserEntity;

  @Column({ type: 'int', nullable: true, default: 1 })
  authVersion: number;

  refreshAuthVersion(willSave: boolean = false) {
    this.authVersion = new Date().getTime() % AUTH_VERSION_DIV;
    return willSave ? this.save() : 0;
  }
}
