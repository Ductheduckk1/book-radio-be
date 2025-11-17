/* eslint-disable @typescript-eslint/no-unused-vars,@typescript-eslint/require-await */
import { DeleteQueryBuilder, In, UpdateResult } from 'typeorm';
import { EntityId } from 'typeorm/repository/EntityId';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import _ from 'lodash';

import { BaseEntity } from '@base/model/model.entity';
import { CreateOrUpdateService } from '@base/api/services/create-or-update.service';
import { IQueryOptions } from '@base/api/services/generic.service';

export class DeleteService<E extends BaseEntity, IOption> extends CreateOrUpdateService<
  E,
  IOption
> {
  /* Soft Delete */
  async softDeleteById<T>(
    id: EntityId,
    deletedById: number,
    dto?: T,
    options?: IQueryOptions,
  ): Promise<UpdateResult> {
    return this.softDeleteOneBy({ id } as FindOptionsWhere<E>, deletedById, dto, options);
  }

  async softDeleteOneBy<T>(
    where: FindOptionsWhere<E>,
    deletedById: number,
    dto?: T,
    options?: IQueryOptions,
  ): Promise<UpdateResult> {
    await this.updateOneBy(where, { deletedById, ...dto }, options);
    return this.repository.softDelete(where);
  }

  async softDeleteBy<T>(
    where: FindOptionsWhere<E>,
    deletedById: number,
    dto?: T,
    options?: IQueryOptions,
  ): Promise<UpdateResult> {
    await this.repository.update(where, { deletedById, ...dto } as QueryDeepPartialEntity<E>);
    return this.repository.softDelete(where);
  }

  /* Delete */
  protected async actionPreDelete<T>(
    queryBuilder: DeleteQueryBuilder<E>,
    where?: T,
    options?: IQueryOptions,
  ): Promise<DeleteQueryBuilder<E>> {
    return queryBuilder;
  }

  protected async actionPostDelete<T>(
    deleteResult: DeleteResult,
    where?: T,
    options?: IQueryOptions,
  ) {
    /* */
  }

  async deleteById(id: EntityId, options?: IQueryOptions): Promise<void> {
    const opt = _.set(options ?? {}, 'extraData.id', id);
    await this.deleteBy({ id } as FindOptionsWhere<E>, opt);
  }

  async deleteBy<T>(where: FindOptionsWhere<E>, options?: IQueryOptions): Promise<void> {
    try {
      let queryBuilder = this.repository.createQueryBuilder(this.alias).delete().where(where);
      queryBuilder = await this.actionPreDelete(queryBuilder, where, options);

      const deleteResult = await queryBuilder.execute();

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-boolean-literal-compare
      if (options?.skipThrow === false && deleteResult.affected === 0) throw this.getNotFound();

      await this.actionPostDelete(deleteResult, where, options);
    } catch (e) {
      this.handleDbError(e);
    }
  }

  /* Bulk Delete */
  async bulkDeleteByIds(ids: EntityId[], options?: IQueryOptions): Promise<void> {
    await this.repository.delete({
      id: In(ids),
    } as FindOptionsWhere<E>);
  }

  async bulkDeleteBy(where: FindOptionsWhere<E>, options?: IQueryOptions): Promise<void> {
    await this.repository.delete(where);
  }
}
