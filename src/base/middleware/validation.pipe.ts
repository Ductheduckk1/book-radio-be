import { ArgumentMetadata, Injectable, ValidationPipe as NestValidationPipe } from '@nestjs/common';
import { ValidationError as NestValidationError } from '@nestjs/common/interfaces/external/validation-error.interface';

import { ValidationError } from '@base/api/exception';

@Injectable()
export class ValidationPipe extends NestValidationPipe {
  async transform(value: { filter: any }, metadata: ArgumentMetadata) {
    if (metadata.type === 'query' && typeof value?.filter === 'string')
      try {
        value.filter = JSON.parse(value?.filter);
      } catch (e) {
        /* empty */
      }
    return super.transform(value, metadata);
  }
}

export const exceptionFactory = (validationErrors: NestValidationError[] = []) =>
  new ValidationError(validationErrors);
