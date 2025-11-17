import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';

import { BaseCrudService, IQueryOptions } from '@base/api';
import { LoggingService } from '@base/logging';

import { ChapterEntity } from '../entities/chapter.entity';

@Injectable()
export class ChapterService extends BaseCrudService<ChapterEntity> {
  constructor(
    @InjectRepository(ChapterEntity)
    protected readonly repository: Repository<ChapterEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(ChapterEntity, repository, 'chapter', loggingService.getLogger(ChapterService.name));
  }

  public async preSoftDelete(
    where: FindOptionsWhere<ChapterEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }

  async getManyBy(where: FindOptionsWhere<ChapterEntity>) {
    return this.repository.find({
      where,
      order: { position: 'ASC' },
    });
  }
}
