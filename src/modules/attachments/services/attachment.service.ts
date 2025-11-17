import fs from 'fs';

import { Injectable } from '@nestjs/common';
import { DeleteQueryBuilder, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';

import { BaseCrudService, IQueryOptions } from '@base/api';
import * as HttpExc from '@base/api/exception';
import { LoggingService } from '@base/logging';

import { AttachmentEntity } from '@modules/attachments/entities/attachment.entity';
import { AttachmentDto } from '@modules/attachments/dtos/attachment.dto';
import { AttachmentDriver } from '@modules/attachments/enums/attachment.enum';

@Injectable()
export class AttachmentService extends BaseCrudService<AttachmentEntity> {
  constructor(
    @InjectRepository(AttachmentEntity)
    protected readonly repository: Repository<AttachmentEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(
      AttachmentEntity,
      repository,
      'attachment',
      loggingService.getLogger(AttachmentService.name),
    );
  }

  protected async actionPreCreate<T>(
    dto: T & AttachmentDto,
    options?: IQueryOptions & {
      extraData?: {
        file: Express.Multer.File;
      };
    },
  ): Promise<T> {
    const { file } = options.extraData || {};
    if (!file) {
      throw new HttpExc.BadRequest({
        errorCode: 'ATTACHMENT.FILE_REQUIRED',
      });
    }
    Object.assign(dto, {
      displayName: dto.displayName || file.originalname,
      originalName: file.originalname,
      mimeType: file.mimetype,
      extension: file.originalname.split('.').pop(),
      size: file.size,
      destination: file.destination,
      path: file.path,
      driver: AttachmentDriver.LOCAL,
    });
    return this.actionPreCreateOrUpdate(dto, null, options);
  }

  protected async actionPreDelete<T>(
    queryBuilder: DeleteQueryBuilder<AttachmentEntity>,
    where?: T,
    options?: IQueryOptions,
  ): Promise<DeleteQueryBuilder<AttachmentEntity>> {
    const records = await this.repository.find({ where });
    options.extraData = { records };
    return queryBuilder;
  }

  protected async actionPostDelete<T>(
    deleteResult: DeleteResult,
    where?: T,
    options?: IQueryOptions & {
      extraData?: {
        records: AttachmentEntity[];
      };
    },
  ) {
    const { records } = options?.extraData || {};
    records.forEach((record) => {
      fs.unlinkSync(record.path);
    });
  }
}
