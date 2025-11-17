import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { BooksEntity } from '@modules/books/entities/books.entity';

@Entity('reviews')
export class ReviewEntity extends BaseUserEntity {
  @Column({ type: 'int' })
  @Index()
  bookId: number;

  @Column({ type: 'int', width: 1 })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment?: string | null;

  @ManyToOne(() => BooksEntity, () => undefined, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'book_id' })
  book?: BooksEntity;
}
