import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { FindOptionsWhere } from 'typeorm/find-options/FindOptionsWhere';

import { ExistValidator, isArgsExistedType, ValidatorExistType } from '@base/validators';

import { UserEntity } from '@modules/users/entities/user.entity';
import { UserStatus } from '@modules/users/enums/user.enum';

interface MyValidationArguments extends ValidationArguments {
  object: {
    email?: string;
    username?: string;
  };
  constraints: [ValidatorExistType];
}

@ValidatorConstraint({ name: 'EmailUserExistValidator', async: true })
@Injectable()
export class EmailUserExistValidator
  extends ExistValidator
  implements ValidatorConstraintInterface
{
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {
    super();
  }

  async validate(email: string, args: MyValidationArguments) {
    const count = await this.userRepository.countBy({ email });
    const shouldExisted = isArgsExistedType(args);

    if (count && !shouldExisted) {
      this.message = 'USER.EMAIL_EXISTED';
      return false;
    }

    if (!count && shouldExisted) {
      this.message = 'USER.EMAIL_NOT_EXIST';
      return false;
    }

    return true;
  }
}

@ValidatorConstraint({ name: 'RegisteringUserExistValidator', async: true })
@Injectable()
export class RegisteringUserExistValidator
  extends ExistValidator
  implements ValidatorConstraintInterface
{
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {
    super();
  }

  async validate(value: string, args: MyValidationArguments) {
    const { email } = args.object;
    const findOption: FindOptionsWhere<UserEntity>[] = [];
    email &&
      findOption.push({
        email,
        status: In([UserStatus.ACTIVE, UserStatus.IN_ACTIVE]),
      });
    const user = await this.userRepository.findOneBy(findOption);

    if (!user) return true;

    switch (true) {
      case user.email === email:
        this.message = 'USER.EMAIL_EXISTED';
        break;
    }

    return false;
  }
}
