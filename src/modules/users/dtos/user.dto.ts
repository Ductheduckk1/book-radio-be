import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { PartialType, PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

import { ApiProperty, enumProperty } from '@base/swagger';
import { factorySpecificationQueryDto } from '@base/api/dtos/query-specification.dto';
import { ToLowerCase, TransformInt, Trim } from '@base/validators';

import { Gender, UserStatus } from '@modules/users/enums/user.enum';
import { RegisteringUserExistValidator } from '@modules/users/validators/user-exist.validator';

const SEARCH_VALID = ['email', 'fullName', 'username'];

const SORT_VALID = ['id', 'email', 'fullName', 'username', 'createdAt', 'updatedAt'];

export class EmailUserDto {
  @ApiProperty({ example: 'superadmin@gmail.com' })
  @IsNotEmpty()
  @Trim()
  @ToLowerCase()
  @MinLength(1)
  @MaxLength(255)
  @IsEmail()
  email: string;
}

export class RegisterUserDto {
  @ApiProperty({ example: 'superadmin@gmail.com' })
  @IsNotEmpty()
  @Trim()
  @ToLowerCase()
  @Validate(RegisteringUserExistValidator)
  @MinLength(1)
  @MaxLength(255)
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123123' })
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(30)
  // @Matches(PASSWORD_REGEX.HIGH.regex, { message: PASSWORD_REGEX.HIGH.message })
  password: string;

  @IsOptional()
  @Trim()
  @MinLength(1)
  @MaxLength(30)
  fullName?: string;

  @IsOptional()
  @Trim()
  @MinLength(1)
  @MaxLength(255)
  avatar?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dateOfBirth?: Date;

  @IsOptional()
  @ApiProperty(enumProperty({ enum: Gender }))
  @IsEnum(Gender)
  @TransformInt()
  gender?: Gender;
}

export class UpdateMeDto extends PartialType(
  PickType(RegisterUserDto, ['fullName', 'avatar', 'dateOfBirth', 'gender']),
) {}

class FilterUserDto {
  @IsOptional()
  @IsInt()
  id?: number;
}

export class ListUserQueryDto extends factorySpecificationQueryDto({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterUserDto,
  filterExample: { status: UserStatus.ACTIVE },
}) {}

export const EXTRA_MODELS = [ListUserQueryDto, FilterUserDto];
