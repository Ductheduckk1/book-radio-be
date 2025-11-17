import { Column, Entity } from 'typeorm';
import { Expose } from 'class-transformer';

import { BaseUserEntity } from '@base/model/model-user.entity';
import { EnumColumn } from '@base/model/model.decorator';
import { uploadUrl } from '@base/util/url.util';

import {
  AttachmentDriver,
  AttachmentRelatedType,
} from '@modules/attachments/enums/attachment.enum';

@Entity('attachments')
export class AttachmentEntity extends BaseUserEntity {
  @Column()
  displayName: string;

  @Column()
  originalName: string;

  @Column()
  mimeType: string;

  @Column()
  extension: string;

  @Column()
  size: number;

  @Column()
  destination: string;

  @Column()
  path: string;

  @EnumColumn({ enum: AttachmentDriver })
  driver: AttachmentDriver;

  @Column({ nullable: true })
  relatedId?: number;

  @EnumColumn({ enum: AttachmentRelatedType })
  relatedType: AttachmentRelatedType;

  @Expose()
  get url() {
    return uploadUrl(this.path, this.driver);
  }
}
