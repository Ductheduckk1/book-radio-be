/* eslint-disable @typescript-eslint/require-await */
import { Brackets, ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { castArray } from 'lodash';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import { FindManyOptions } from 'typeorm/find-options/FindManyOptions';

import { BaseEntity } from '@base/model/model.entity';
import {
  PaginationSpecificationDto,
  QuerySpecificationDto,
  SortSpecificationDto,
} from '@base/api/dtos/query-specification.dto';
import { GenericService, IQueryOptions } from '@base/api/services/generic.service';
import { randomAlphabet } from '@base/util';
import { PaginatedResult } from '@base/api';

import { config } from '@config';

export class ListService<E extends BaseEntity, IOption> extends GenericService<E, IOption> {
  /* List */
  async getTotalRows(where: FindOptionsWhere<E>): Promise<number> {
    const { rowsCount } = await this.repository
      .createQueryBuilder(this.alias)
      .where(where)
      .select('count(*)', 'rowsCount')
      .getRawOne();
    return rowsCount;
  }

  async list(queryDto: QuerySpecificationDto = {}): Promise<E[]> {
    try {
      Object.assign(queryDto, { disablePagination: true });
      const queryBuilder = await this.prepareFindAllQuery(queryDto);
      const entities = await queryBuilder.getMany();
      return await this.actionPostList(entities, queryDto);
    } catch (e) {
      this.handleDbError(e);
    }
  }

  async listWithPage(queryDto: QuerySpecificationDto = {}, opts?: IQueryOptions) {
    try {
      const queryBuilder = await this.prepareFindAllQuery(queryDto, opts);
      const [entities, totalItems] = await queryBuilder.getManyAndCount();
      const data = await this.actionPostList(entities, queryDto);

      return new PaginatedResult(data, queryDto, { totalItems });
    } catch (e) {
      this.handleDbError(e);
    }
  }

  async find(options: FindManyOptions<E>) {
    return this.repository.find(options).catch((e) => this.handleDbError(e)) as Promise<E[]>;
  }

  /* Helper */
  protected async prepareFindAllQuery(
    queryDto: QuerySpecificationDto,
    opts?: IQueryOptions,
  ): Promise<SelectQueryBuilder<E>> {
    let queryBuilder = this.repository.createQueryBuilder(this.alias);
    queryBuilder = await this.actionPreList(queryBuilder, queryDto, opts);
    queryBuilder = this.setFilter(queryBuilder, queryDto);
    queryBuilder = this.setSearch(queryBuilder, queryDto);
    queryBuilder = this.setSorting(queryBuilder, queryDto);
    queryBuilder = this.setPagination(queryBuilder, queryDto);
    return queryBuilder;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected async actionPreList(
    queryBuilder: SelectQueryBuilder<E>,
    queryDto?: QuerySpecificationDto,
    opts?: IQueryOptions,
  ): Promise<SelectQueryBuilder<E>> {
    return queryBuilder;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected async actionPostList(records: E[], queryDto?: QuerySpecificationDto): Promise<E[]> {
    return records;
  }

  /* Sort */
  /**
   * if the first character is '-', sort descending; otherwise, sort ascending
   */
  protected setSorting<T>(
    queryBuilder: SelectQueryBuilder<T>,
    { sort = undefined }: SortSpecificationDto,
  ) {
    if (sort) {
      Object.entries(sort).map(([sortByColumn, sortDirection]) => {
        RegExp(/\.(?=[A-Za-z])/).exec(sortByColumn)
          ? queryBuilder.addOrderBy(`${sortByColumn}`, sortDirection)
          : queryBuilder.addOrderBy(`${this.alias}.${sortByColumn}`, sortDirection);
      });
    }

    return queryBuilder;
  }

  /* Pagination */
  protected setPagination<T>(
    queryBuilder: SelectQueryBuilder<T>,
    {
      pageSize = config.PAGINATION_PAGE_SIZE,
      pageNumber = 1,
      disablePagination = false,
    }: PaginationSpecificationDto,
  ) {
    if (disablePagination) return queryBuilder;

    queryBuilder.take(pageSize);
    queryBuilder.skip(pageSize * (pageNumber - 1));
    return queryBuilder;
  }

  /* Search */
  protected setSearch(
    queryBuilder: SelectQueryBuilder<E>,
    { searchFields, search }: QuerySpecificationDto,
  ): SelectQueryBuilder<E> {
    if (searchFields && search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          searchFields.forEach((key) =>
            RegExp(/\.(?=[A-Za-z])/).exec(key)
              ? qb.orWhere(
                  `LOWER(unaccent(CAST(${key} AS varchar))) ILIKE LOWER(unaccent(:search))`,
                  { search: `%${search}%` },
                )
              : qb.orWhere(
                  `LOWER(unaccent(CAST(${this.alias}.${key} AS varchar))) ILIKE LOWER(unaccent(:search))`,
                  { search: `%${search}%` },
                ),
          );
        }),
      );
    }
    return queryBuilder;
  }

  /* Filter */
  protected setFilter(
    queryBuilder: SelectQueryBuilder<E>,
    { filter }: QuerySpecificationDto,
  ): SelectQueryBuilder<E> {
    if (filter) {
      Object.entries(filter).forEach((item) => this._processFilter(queryBuilder, item));
    }
    return queryBuilder;
  }

  private _processFilter(
    queryBuilder: SelectQueryBuilder<E>,
    [filterKey, filterValues]: [string, any],
  ): SelectQueryBuilder<E> {
    // eslint-disable-next-line prefer-const
    let [key, suffix] = filterKey.split('_');
    suffix = suffix?.toUpperCase();
    const { sqlRaw, queryParams } = this._processFilterBySuffix(suffix, key, filterValues);

    sqlRaw && queryBuilder.andWhere(sqlRaw, queryParams);
    return queryBuilder;
  }

  private _processFilterBySuffix(
    suffix: string,
    key: string,
    filterValues: string,
    alias: string = this.alias,
  ) {
    let sqlRaw: string;
    let queryParams: ObjectLiteral;
    const randomKey: string = randomAlphabet(10);

    if (key.includes('.')) {
      const [filterAlias, filterColumn] = key.split('.');
      return this._processFilterBySuffix(suffix, filterColumn, filterValues, filterAlias);
    }

    if (suffix === 'IN') {
      sqlRaw = `${alias}.${key} IN (:...${randomKey})`;
      queryParams = { [randomKey]: castArray(filterValues) };
      (!Array.isArray(filterValues) || filterValues.length === 0) && (sqlRaw = null);
      return { sqlRaw, queryParams };
    }

    if (suffix === 'NOTIN') {
      sqlRaw = `${alias}.${key} NOT IN (:...${randomKey})`;
      queryParams = { [randomKey]: castArray(filterValues) };
      (!Array.isArray(filterValues) || filterValues.length === 0) && (sqlRaw = null);
      return { sqlRaw, queryParams };
    }

    if (suffix === 'RANGE') {
      const randomEndDateKey: string = randomAlphabet(10);
      sqlRaw = `${alias}.${key} between :${randomKey} and :${randomEndDateKey}`;
      queryParams = {
        [randomKey]: filterValues[0],
        [randomEndDateKey]: filterValues[1],
      };
      return { sqlRaw, queryParams };
    }

    if (suffix === 'ISNULL') {
      sqlRaw = `${alias}.${key} IS ${filterValues ? '' : 'NOT'} NULL`;
      queryParams = {};
      return { sqlRaw, queryParams };
    }
    if (suffix === 'GTE') {
      sqlRaw = `${alias}.${key} >= :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }
    if (suffix === 'LTE') {
      sqlRaw = `${alias}.${key} <= :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }
    if (suffix === 'GT') {
      sqlRaw = `${alias}.${key} > :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }
    if (suffix === 'LT') {
      sqlRaw = `${alias}.${key} < :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }

    if (suffix === 'CONTAIN') {
      sqlRaw = `${alias}.${key} @> :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }

    if (suffix === 'OVERLAP') {
      sqlRaw = `${alias}.${key} && :${randomKey}`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }

    if (suffix === 'CONTAINALL') {
      sqlRaw = `${alias}.${key} @> all(array[:...${randomKey}]::jsonb[])`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }
    if (suffix === 'CONTAINANY') {
      sqlRaw = `${alias}.${key} @> any(array[:...${randomKey}]::jsonb[])`;
      queryParams = { [randomKey]: filterValues };
      return { sqlRaw, queryParams };
    }
    if (suffix === 'ISEMPTY') {
      sqlRaw = `array_length(${alias}.${key}, 1) IS ${filterValues ? '' : 'NOT'} NULL`;
      queryParams = {};
      return { sqlRaw, queryParams };
    }

    sqlRaw = `${alias}.${key} = :${randomKey}`;
    queryParams = { [randomKey]: filterValues };
    return { sqlRaw, queryParams };
  }
}
