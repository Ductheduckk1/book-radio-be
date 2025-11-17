import { Column, Entity, ManyToOne, OneToMany } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { BooksEntity } from '@modules/books/entities/books.entity';
import { BookmarkEntity } from '@modules/bookmark/entities/bookmark.entity';

@Entity('chapter')
export class ChapterEntity extends BaseUserEntity {
  @Column()
  title: string;

  @Column()
  position: number;

  @Column({type: 'text', nullable: true })
  content: string;

  @Column()
  bookId: number;

  @ManyToOne(() => BooksEntity)
  book: BooksEntity;

  @OneToMany(() => BookmarkEntity, (bookmark) => bookmark.chapter, {
    onDelete: 'CASCADE',
  })
  bookmarks: BookmarkEntity[];
}
