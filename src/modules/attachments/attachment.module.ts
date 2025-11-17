import fs from 'fs';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { uniqueFileName } from '@base/util/multer.helper';

import { AttachmentEntity } from '@modules/attachments/entities/attachment.entity';
import { AttachmentController } from '@modules/attachments/controllers/attachment.controller';
import { AttachmentService } from '@modules/attachments/services/attachment.service';
import { DIRECTORY_ATTACHMENT_RELATED_TYPE } from '@modules/attachments/constants/attachment.constant';
import { AttachmentRelatedType } from '@modules/attachments/enums/attachment.enum';

import { ConfigService } from '@config';

@Module({
  imports: [
    TypeOrmModule.forFeature([AttachmentEntity]),
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        limits: {
          fileSize: configService.UPLOAD_LIMIT,
        },
        storage: diskStorage({
          destination: (req, file, cb) => {
            const {
              body: { relatedType },
            } = req;
            const UPLOAD_DIR = configService.UPLOAD_PATH;
            const directory = [
              UPLOAD_DIR,
              DIRECTORY_ATTACHMENT_RELATED_TYPE[relatedType ?? AttachmentRelatedType.DEFAULT],
            ].join('/');
            if (!fs.existsSync(directory)) {
              fs.mkdirSync(directory, { recursive: true });
            }
            cb(null, directory);
          },
          filename: (req, file, cb) => {
            cb(null, uniqueFileName(file.originalname));
          },
        }),
      }),
    }),
  ],
  controllers: [AttachmentController],
  providers: [AttachmentService],
  exports: [AttachmentService],
})
export class AttachmentModule {}
