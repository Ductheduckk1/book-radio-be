import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';

import { BaseCrudService, IQueryOptions } from '@base/api';
import { LoggingService } from '@base/logging';

import { GenresEntity } from '../entities/genres.entity';

@Injectable()
export class GenresService extends BaseCrudService<GenresEntity> {
  constructor(
    @InjectRepository(GenresEntity)
    protected readonly repository: Repository<GenresEntity>,
    private readonly loggingService: LoggingService,
  ) {
    super(GenresEntity, repository, 'genres', loggingService.getLogger(GenresService.name));
  }

  public async preSoftDelete(
    where: FindOptionsWhere<GenresEntity>,
    deletedById: number,
    options?: IQueryOptions,
  ) {
    const { records } = options.extraData;
    await this.repository.update(where, { deletedById });
    return this.repository.softDelete(where);
  }
}
