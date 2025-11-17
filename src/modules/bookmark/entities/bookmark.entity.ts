import { Column, Entity, ManyToOne } from 'typeorm';

import { BaseUserEntity } from '@base/model/model-user.entity';

import { ChapterEntity } from '@modules/chapter/entities/chapter.entity';

@Entity('bookmark')
export class BookmarkEntity extends BaseUserEntity {
  @Column()
  title: string;

  @Column()
  position: number;

  @Column({ nullable: true })
  content: string;

  @Column()
  chapterId: number;

  @ManyToOne(() => ChapterEntity)
  chapter: ChapterEntity;
}
