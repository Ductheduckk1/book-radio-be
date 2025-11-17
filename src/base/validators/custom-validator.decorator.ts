import {
  ValidationArguments,
  registerDecorator,
  ValidationOptions,
  IsPositive,
  IsInt,
  IsDateString,
  Length,
  Min,
} from 'class-validator';
import { applyDecorators } from '@nestjs/common';
import ValidatorJS from 'validator';

export function GreaterThan(property: string, validationOptions?: ValidationOptions) {
  return function (object: Record<string, any>, propertyName: string) {
    registerDecorator({
      name: 'GreaterThan',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(propertyValue: number, args: ValidationArguments) {
          return propertyValue > args.object[args.constraints[0]];
        },
        defaultMessage(args: ValidationArguments) {
          return `"${args.property}" must be greater than "${String(args.constraints[0])}"`;
        },
      },
    });
  };
}

export function GreaterThanOrEqual(property: string, validationOptions?: ValidationOptions) {
  return function (object: Record<string, any>, propertyName: string) {
    registerDecorator({
      name: 'GreaterThanOrEqual',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(propertyValue: number, args: ValidationArguments) {
          return propertyValue >= args.object[args.constraints[0]];
        },
        defaultMessage(args: ValidationArguments) {
          return `"${args.property}" must be greater than or equal to "${String(
            args.constraints[0],
          )}"`;
        },
      },
    });
  };
}

export function IsIntPositive(validationOptions?: ValidationOptions) {
  return applyDecorators(IsPositive(validationOptions), IsInt(validationOptions));
}

export function IsIntNative(validationOptions?: ValidationOptions) {
  return applyDecorators(Min(0, validationOptions), IsInt(validationOptions));
}

export function IsDateOnlyStrict(
  options?: ValidatorJS.IsISO8601Options,
  validationOptions?: ValidationOptions,
) {
  return applyDecorators(
    IsDateString({ strict: true, ...options }, validationOptions),
    Length(10, 10, validationOptions),
  );
}

export function IsDateTimeStrict(
  options?: ValidatorJS.IsISO8601Options,
  validationOptions?: ValidationOptions,
) {
  return applyDecorators(
    IsDateString({ strict: true, ...options }, validationOptions),
    Length(20, 20, validationOptions),
  );
}
