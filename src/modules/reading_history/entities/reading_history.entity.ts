import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiHideProperty } from '@nestjs/swagger';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { UserEntity } from '@modules/users/entities/user.entity';
import { BooksEntity } from '@modules/books/entities/books.entity';

@Entity('reading_history')
export class ReadingHistoryEntity extends BaseUserEntity {
  @Column({ nullable: true })
  userId: number;

  @Column({ nullable: true })
  bookId: number;

  @Column({ nullable: true })
  readAt: Date;

  @Column({ nullable: true })
  device: string;

  @ApiHideProperty()
  @ManyToOne(() => UserEntity)
  @JoinColumn()
  user: UserEntity;

  @ApiHideProperty()
  @ManyToOne(() => BooksEntity)
  @JoinColumn()
  book: BooksEntity;
}
