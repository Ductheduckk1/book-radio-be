import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { ExistValidator, ValidatorExistType } from '@base/validators';

import { UserEntity } from '@modules/users/entities/user.entity';

interface MyValidationArguments extends ValidationArguments {
  object: any;
  constraints: [ValidatorExistType];
}

@ValidatorConstraint({ name: 'UserIdExistValidator', async: true })
@Injectable()
export class UserIdExistValidator extends ExistValidator implements ValidatorConstraintInterface {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {
    super();
  }

  async validate(id: number, args: MyValidationArguments) {
    const count = await this.repository.countBy({ id });
    return this.validateCount(count, args, 'USER.ID');
  }
}

@ValidatorConstraint({ name: 'UserIdsExistValidator', async: true })
@Injectable()
export class UserIdsExistValidator extends ExistValidator implements ValidatorConstraintInterface {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {
    super();
  }

  async validate(ids: number[], args: MyValidationArguments) {
    if (!ids.length) return true;

    const count = await this.repository.countBy({ id: In(ids) });
    if (count !== ids.length) {
      this.message = 'USER.IDS_NOT_EXIST';
      return false;
    }

    return true;
  }
}
