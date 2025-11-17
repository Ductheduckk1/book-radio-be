import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ApiHideProperty } from '@nestjs/swagger';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { BooksEntity } from '@modules/books/entities/books.entity';

@Entity('reading_progress')
export class ReadingProgressEntity extends BaseUserEntity {
  @Column()
  bookId: number;

  @Column()
  chapterId: number;

  @Column('decimal', { precision: 5, scale: 2 })
  progressPercent: number;

  @ApiHideProperty()
  @ManyToOne(() => BooksEntity)
  @JoinColumn()
  book: BooksEntity;
}
