import { Injectable } from '@nestjs/common';

import { BaseEntity } from '@base/model/model.entity';
import { DeleteService } from '@base/api/services/delete.service';

export { IQueryOptions } from '@base/api/services/generic.service';

/**
 * Base service class for NestJS projects.
 */
@Injectable()
export class BaseCrudService<
  E extends BaseEntity,
  IOption = Record<string, any>,
> extends DeleteService<E, IOption> {}
