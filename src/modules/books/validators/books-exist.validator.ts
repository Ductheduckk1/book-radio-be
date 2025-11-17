import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { ExistValidator, ValidatorExistType } from '@base/validators';

import { BooksEntity } from '../entities/books.entity';

interface MyValidationArguments extends ValidationArguments {
  object: any;
  constraints: [ValidatorExistType];
}
@ValidatorConstraint({ name: 'BookIdExistValidator', async: true })
@Injectable()
export class BookIdExistValidator extends ExistValidator implements ValidatorConstraintInterface {
  constructor(
    @InjectRepository(BooksEntity)
    private readonly repository: Repository<BooksEntity>,
  ) {
    super();
  }

  async validate(id: number, args: MyValidationArguments) {
    const count = await this.repository.countBy({ id });
    return this.validateCount(count, args, 'BOOKS.ID');
  }
}

@ValidatorConstraint({ name: 'BooksIdsExistValidator', async: true })
@Injectable()
export class BooksIdsExistValidator extends ExistValidator implements ValidatorConstraintInterface {
  constructor(
    @InjectRepository(BooksEntity)
    private readonly repository: Repository<BooksEntity>,
  ) {
    super();
  }

  async validate(ids: number[], args: MyValidationArguments) {
    if (!ids.length) return true;
    const count = await this.repository.countBy({
      id: In(ids),
    });
    if (count !== ids.length) {
      this.message = 'BOOKS.IDS_NOT_EXIST';
      return false;
    }
    return true;
  }
}
