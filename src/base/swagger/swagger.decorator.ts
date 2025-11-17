import {
  ApiOperation as SwgOperation,
  ApiTags as SwgApiTags,
  ApiBearerAuth,
  ApiExtraModels,
  ApiOkResponse,
  getSchemaPath,
  ApiSecurity,
  ApiQuery,
} from '@nestjs/swagger';
import { ApiOperationOptions } from '@nestjs/swagger/dist/decorators/api-operation.decorator';
import { applyDecorators, Type } from '@nestjs/common';

import { PaginatedMeta, PaginatedResult } from '@base/api';

export * from '@nestjs/swagger';

const createApiOperation = (defaultOptions: ApiOperationOptions) => {
  return (options?: ApiOperationOptions): MethodDecorator =>
    SwgOperation({
      ...defaultOptions,
      ...options,
    });
};

export const ApiOperation = createApiOperation({ summary: 'Summary description' });
export const ApiListOperation = createApiOperation({ summary: 'List all records' });
export const ApiRetrieveOperation = createApiOperation({
  summary: 'Get detailed information for record',
});
export const ApiCreateOperation = createApiOperation({ summary: 'Create new record' });
export const ApiUpdateOperation = createApiOperation({ summary: 'Edit record' });
export const ApiPartialOperation = createApiOperation({ summary: 'Update record' });
export const ApiDeleteOperation = createApiOperation({ summary: 'Delete record' });
export const ApiBulkDeleteOperation = createApiOperation({ summary: 'Bulk delete record' });
export const ApiBulkUpdateOperation = createApiOperation({ summary: 'Bulk many record' });
export const ApiUpdateManyOperation = createApiOperation({
  summary: 'Update many records with different update data',
});

export function ApiEGateSecurity(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiSecurity('eGateSignature'),
    ApiSecurity('eGateCode'),
    ApiSecurity('borderGateCode'),
  );
}
export function ApiEGateQuery(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiQuery({
      name: 'timestamp',
      content: {
        'application/json': {
          schema: {
            type: 'string',
            format: 'timestamp',
          },
        },
      },
      required: true,
    }),
    ApiQuery({
      name: 'nonce',
      content: {
        'application/json': {
          schema: {
            type: 'string',
          },
        },
      },
      required: true,
    }),
  );
}

export function ApiTagsAndBearer(...tags: string[]) {
  return applyDecorators(ApiBearerAuth(), SwgApiTags(...tags));
}

export const ApiPaginatedResponse = <TModel extends Type>(model?: TModel) => {
  return applyDecorators(
    ApiExtraModels(...(model ? [PaginatedResult, model] : [PaginatedResult])),
    ApiOkResponse({
      schema: {
        title: `PaginatedResponseOf ${model?.name}`,
        allOf: [
          { $ref: getSchemaPath(PaginatedResult) },
          {
            properties: {
              data: {
                type: 'array',
                items: model ? { $ref: getSchemaPath(model) } : undefined,
              },
              meta: {
                items: { $ref: getSchemaPath(PaginatedMeta) },
              },
            },
          },
        ],
      },
    }),
  );
};
