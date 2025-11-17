import { Repository, SelectQueryBuilder } from 'typeorm';
import { Logger } from 'log4js';
import { EntityId } from 'typeorm/repository/EntityId';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import { FindOneOptions } from 'typeorm/find-options/FindOneOptions';
import { Logger as NestLogger } from '@nestjs/common';

import * as HttpExc from '@base/api/exception';
import { BaseEntity } from '@base/model/model.entity';
import { QueryDbError } from '@base/db/pg/db.constant';
import { appDataSource } from '@base/db/pg/db.module';
import { Payload } from '@base/api';
import { RedisService } from '@base/db/redis';
import { BaseCacheService } from '@base/api/services/base-cache.service';

import { User } from '@modules/auth';

export interface ICacheApi {
  urlSuffix: string;
}

export interface IQueryOptions {
  skipThrow?: boolean;
  extraData?: Record<string, any>;
  user?: User;
  updateOpt?: {
    skipOldRecord?: boolean;
  };
  updateManyOpt?: {
    includeOldRecord?: boolean;
  };
}

export interface IServiceOptions {
  redisService?: RedisService;
  aliasUp?: string;
  alias?: string;
  cacheApi?: ICacheApi;
}

export class GenericService<E extends BaseEntity, IOption> extends BaseCacheService {
  private readonly nestLogger: NestLogger = new NestLogger(GenericService.name);

  constructor(
    protected readonly model: any,
    protected readonly repository: Repository<E>,
    protected readonly alias: string,
    protected readonly logger: Logger,
    protected options?: IServiceOptions & IOption,
  ) {
    super(options);
    this.options = Object.assign({}, this.options, {
      aliasUp: this.alias.toUpperCase(),
      alias: this.alias,
    });

    this.nestLogger.verbose(`Initialized ${logger.category}`);
  }

  /* Repository */
  getQueryBuilder(): SelectQueryBuilder<E> {
    return this.repository.createQueryBuilder(this.alias);
  }

  /* Handle */
  protected getName(): string {
    return this.alias.replace(/^\w/, (c) => c.toUpperCase());
  }

  recordOrNotFound<T = any>(record: T, options?: IQueryOptions): T {
    if (!record && !options?.skipThrow) throw this.getNotFound();

    return record;
  }

  getNotFound<TData>(payload?: Payload<TData>): HttpExc.NotFound<TData> {
    return new HttpExc.NotFound<TData>({
      errorCode: this.alias.toUpperCase() + '.' + HttpExc.NOT_FOUND,
      message: this.getName() + ' not found',
      ...payload,
    });
  }

  getForbidden<TData>(payload?: Payload<TData>, errorCodeExtra?: string): HttpExc.Forbidden<TData> {
    return new HttpExc.Forbidden<TData>({
      errorCode: this.alias.toUpperCase() + '.FORBIDDEN' + errorCodeExtra,
      ...payload,
    });
  }

  protected handleDbError(error: any) {
    switch (error.code) {
      case QueryDbError.UNIQUE_VIOLATION:
        throw new HttpExc.QueryDbError({
          errorCode: this.alias.toUpperCase() + '.' + HttpExc.DUPLICATE,
          message: error?.detail.replace(/['"()-]/gi, ''),
        });

      case QueryDbError.SYNTAX_ERROR:
        this.logger.error(error);
        throw new HttpExc.QueryDbError({
          errorCode: this.alias.toUpperCase() + '.' + HttpExc.QUERY_DB_ERROR,
          message: 'Syntax error',
        });

      case QueryDbError.INVALID_TEXT_REPRESENTATION:
        this.logger.error(error);
        throw new HttpExc.QueryDbError({
          errorCode: this.alias.toUpperCase() + '.' + HttpExc.QUERY_DB_ERROR,
          message: 'Invalid text input params',
        });

      case QueryDbError.FOREIGN_KEY_VIOLATION:
        this.logger.error(error);
        throw new HttpExc.QueryDbError({
          errorCode: this.alias.toUpperCase() + '.' + HttpExc.PROTECTED,
          message: 'The data is protected, please delete the relevant data first',
        });

      default:
        throw error;
    }
  }

  returningColumns(excludeColumns?: string[]): string[] {
    const columns = this.repository.metadata.ownColumns.map((column) => column.propertyName);
    return excludeColumns?.length
      ? columns.filter((item) => !excludeColumns.includes(item))
      : columns;
  }

  static returningColumns(entity: any, excludeColumns?: string[]): string[] {
    const columns = appDataSource
      .getMetadata(entity)
      .ownColumns.map((column) => column.propertyName);
    if (excludeColumns) return columns.filter((item) => !excludeColumns.includes(item));
    return columns;
  }

  /* Retrieve */
  async getById(id: EntityId, options?: IQueryOptions): Promise<E> {
    return this.getOneBy({ id } as FindOptionsWhere<E>, options);
  }

  // shouldn't relation
  async getOneBy(where: FindOptionsWhere<E>, options?: IQueryOptions): Promise<E> {
    const record = await this.findOneBy(where);
    return this.recordOrNotFound(record, options);
  }

  // shouldn't relation
  async findOneBy(where: FindOptionsWhere<E>): Promise<E> {
    return this.repository.findOneBy(where);
  }

  // should relation in this method
  async getOne(findOption: FindOneOptions<E>, options?: IQueryOptions): Promise<E> {
    const record = await this.repository.findOne(findOption);
    return this.recordOrNotFound(record, options);
  }

  /* Cache */
  async removeCache(...identifiers: string[]) {
    await this.repository.metadata.connection.queryResultCache?.remove(identifiers);
  }

  protected getCacheKey(option: any): string {
    return option;
  }

  async removeCacheBy(option: any) {
    const key = this.getCacheKey(option);
    await this.removeCache(key);
  }
}
