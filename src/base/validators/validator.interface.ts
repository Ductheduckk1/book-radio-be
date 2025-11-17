import { ValidationArguments } from 'class-validator';

import { ValidatorExistType } from '@base/validators/validator-exist.validator';

export interface CompanyValidationArguments<TObject = any> extends ValidationArguments {
  object: {
    companyId: number;
  } & TObject;
  constraints: [ValidatorExistType];
}
