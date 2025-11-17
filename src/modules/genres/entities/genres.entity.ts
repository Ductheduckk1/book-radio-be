import { Column, Entity, JoinTable, ManyToMany } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { BooksEntity } from '@modules/books/entities/books.entity';

@Entity('genres')
export class GenresEntity extends BaseUserEntity {
  @Column({ nullable: true })
  name: string;

  @ManyToMany(() => BooksEntity, (books) => books.genres, {
    onDelete: 'CASCADE',
  })
  @JoinTable({ name: 'genres_books' })
  books: BooksEntity[];
}
