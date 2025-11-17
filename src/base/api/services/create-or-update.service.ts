/* eslint-disable @typescript-eslint/require-await,@typescript-eslint/no-unused-vars */
import { EntityId } from 'typeorm/repository/EntityId';
import { In, InsertResult } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { DeepPartial } from 'typeorm/common/DeepPartial';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import _ from 'lodash';
import { UpdateResult } from 'typeorm/query-builder/result/UpdateResult';
import { plainToInstance } from 'class-transformer';

import { BaseEntity } from '@base/model/model.entity';
import { ListService } from '@base/api/services/list.service';
import { IQueryOptions } from '@base/api/services/generic.service';
import * as HttpExc from '@base/api/exception';

export class CreateOrUpdateService<E extends BaseEntity, IOption> extends ListService<E, IOption> {
  /* Create Or Update */
  protected async actionPreCreateOrUpdate<T>(
    dto: T,
    oldRecord: E,
    options?: IQueryOptions,
  ): Promise<T> {
    return dto;
  }

  protected async actionPostCreateOrUpdate(
    record: E,
    oldRecord: E,
    options?: IQueryOptions,
  ): Promise<E> {
    return record;
  }

  /* Create */
  protected async actionPreCreate<T>(dto: T, options?: IQueryOptions): Promise<T> {
    return this.actionPreCreateOrUpdate(dto, null, options);
  }

  protected async actionPostCreate(record: E, options?: IQueryOptions): Promise<E> {
    return this.actionPostCreateOrUpdate(record, null, options);
  }

  async insert<T>(dto: T, columns?: string[], options?: IQueryOptions): Promise<InsertResult> {
    try {
      const createDto = (await this.actionPreCreate<T>(dto, options)) as QueryDeepPartialEntity<E>;
      const queryBuilder = this.repository.createQueryBuilder().insert();

      columns && queryBuilder.into(this.model, []);
      return await queryBuilder.values(createDto).execute();
    } catch (e) {
      this.handleDbError(e);
    }
  }

  async create<T extends DeepPartial<E>>(dto: T, options?: IQueryOptions): Promise<E> {
    const createDto: DeepPartial<E> = await this.actionPreCreate<T>(dto, options);
    let record = (await this.repository
      .create(createDto)
      .save()
      .catch((e) => this.handleDbError(e))) as E;
    record = await this.actionPostCreate(record, options);
    return record;
  }

  /* Update */
  protected async actionPreUpdateOne<T>(dto: T, oldRecord: E, options?: IQueryOptions): Promise<T> {
    return this.actionPreCreateOrUpdate(dto, oldRecord, options);
  }

  protected async actionPostUpdateOne(
    newRecord: E,
    oldRecord: E,
    options?: IQueryOptions,
  ): Promise<E> {
    return this.actionPostCreateOrUpdate(newRecord, oldRecord, options);
  }

  async updateById<T>(id: EntityId, dto: T, options?: IQueryOptions): Promise<E> {
    return this.updateOneBy({ id } as FindOptionsWhere<E>, dto, options);
  }

  async updateOneBy<T>(where: FindOptionsWhere<E>, dto: T, options?: IQueryOptions): Promise<E> {
    try {
      if (options?.updateOpt?.skipOldRecord) {
        const updateDto = (await this.actionPreUpdateOne<T>(
          dto,
          null,
          options,
        )) as QueryDeepPartialEntity<E>;

        const updateResult = await this.repository
          .createQueryBuilder()
          .update()
          .set(updateDto)
          .where(where)
          .returning('*')
          .execute();

        return this.actionPostUpdateOne(updateResult.raw[0], null, options);
      }

      const record = await this.getOneBy(where, options);
      if (!record) return;

      const updateDto = await this.actionPreUpdateOne<T>(dto, record, options);
      const oldRecord = Object.assign({}, record);
      Object.assign(record, updateDto);
      const ret = await record.save();
      return this.actionPostUpdateOne(ret, oldRecord, options);
    } catch (e) {
      this.handleDbError(e);
    }
  }

  /* Update Many */
  protected async actionPreUpdateMany<T>(
    dto: T,
    oldRecords: E[],
    options?: IQueryOptions,
  ): Promise<T> {
    return dto;
  }

  protected async actionPostUpdateMany(
    newRecords: E[],
    oldRecords: E[],
    updateResult?: UpdateResult,
    options?: IQueryOptions,
  ): Promise<E[]> {
    return newRecords;
  }

  async updateManyBy<T>(where: FindOptionsWhere<E>, dto: T, options?: IQueryOptions): Promise<E[]> {
    try {
      if (options?.updateManyOpt?.includeOldRecord) {
        const oldRecords = await this.find({ where });
        if (!oldRecords.length) return;

        const updateDto = await this.actionPreUpdateMany<T>(dto, oldRecords, options);
        const newRecords: E[] = oldRecords.map((record) => Object.assign({}, record, updateDto));
        await this.repository.save(newRecords);

        return this.actionPostUpdateMany(newRecords, oldRecords, null, options);
      }

      const updateDto = (await this.actionPreUpdateMany<T>(
        dto,
        [],
        options,
      )) as QueryDeepPartialEntity<E>;
      const updateResult = await this.repository.update(where, updateDto);
      return this.actionPostUpdateMany([], [], updateResult, options);
    } catch (e) {
      this.handleDbError(e);
    }
  }

  /* Bulk Update */
  async updateManyDiffData<T>(
    {
      uniqueValues,
      uniqueKey,
      extendFilter,
      extendUpdate,
    }: {
      uniqueValues: T[];
      uniqueKey: string;
      extendFilter?: Record<string, any>;
      extendUpdate?: Record<string, any>;
    },
    options?: IQueryOptions,
  ) {
    const uniqueFilter = {
      [uniqueKey]: In(uniqueValues.map((dto) => dto[uniqueKey])),
    } as FindOptionsWhere<E>;
    const records = await this.repository.findBy({
      ...uniqueFilter,
      ...extendFilter,
    });

    if (records.length !== uniqueValues.length) {
      throw new HttpExc.BadRequest({ errorCode: this.options.aliasUp + '.NOT_ALL_RECORDS_FOUND' });
    }

    const updateValueObj = _.keyBy(uniqueValues, uniqueKey);
    records.forEach((record) => {
      Object.assign(record, updateValueObj[record[uniqueKey]], extendUpdate);
    });

    return this.repository.save(records);
  }

  /* Create or Update */
  protected async actionPreUpsert<T>(dto: T, options?: IQueryOptions): Promise<T> {
    return dto;
  }

  protected async actionPostUpsert(record: E, options?: IQueryOptions): Promise<E> {
    return record;
  }

  async upsertOneBy<T>(
    dto: T,
    overwrite: string[],
    conflictTarget: string | string[],
    columns?: string[],
    returning: string | string[] = '*',
    options?: IQueryOptions,
  ): Promise<E> {
    try {
      const createDto = (await this.actionPreUpsert<T>(dto, options)) as QueryDeepPartialEntity<E>;
      let qb = this.repository.createQueryBuilder().insert().values(createDto);

      if (columns) qb = qb.into(this.model, columns);

      const insertResult = await qb
        .orUpdate(overwrite, conflictTarget)
        .returning(returning)
        .execute();

      const record = plainToInstance<E, E>(this.model, insertResult.raw)[0];
      return await this.actionPostUpsert(record, options);
    } catch (e) {
      this.handleDbError(e);
    }
  }
}
