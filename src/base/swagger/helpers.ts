import { isUndefined, negate, pickBy } from 'lodash';
import { DECORATORS } from '@nestjs/swagger/dist/constants';
import { isConstructor } from '@nestjs/common/utils/shared.utils';
import { METHOD_METADATA } from '@nestjs/common/constants';

export function createParamDecorator<T extends Record<string, any> = any>(
  metadata: T,
  initial: Partial<T>,
): MethodDecorator & ClassDecorator {
  return (
    // eslint-disable-next-line @typescript-eslint/ban-types
    target: object | Function,
    key?: string | symbol,
    descriptor?: TypedPropertyDescriptor<any>,
  ): any => {
    const paramOptions = {
      ...initial,
      ...pickBy(metadata, negate(isUndefined)),
    };

    if (descriptor) {
      const parameters = Reflect.getMetadata(DECORATORS.API_PARAMETERS, descriptor.value) || [];
      Reflect.defineMetadata(
        DECORATORS.API_PARAMETERS,
        [...parameters, paramOptions],
        descriptor.value,
      );
      return descriptor;
    }

    if (typeof target === 'object') {
      return target;
    }

    const propertyKeys = Object.getOwnPropertyNames(target.prototype);

    for (const propertyKey of propertyKeys) {
      if (isConstructor(propertyKey)) {
        continue;
      }

      const methodDescriptor = Object.getOwnPropertyDescriptor(target.prototype, propertyKey);

      if (!methodDescriptor) {
        continue;
      }

      const isApiMethod = Reflect.hasMetadata(METHOD_METADATA, methodDescriptor.value);

      if (!isApiMethod) {
        continue;
      }

      const parameters =
        Reflect.getMetadata(DECORATORS.API_PARAMETERS, methodDescriptor.value) || [];
      Reflect.defineMetadata(
        DECORATORS.API_PARAMETERS,
        [...parameters, paramOptions],
        methodDescriptor.value,
      );
    }
  };
}
