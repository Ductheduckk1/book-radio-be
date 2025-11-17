import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsHexColor,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  Validate,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, IntersectionType, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { isArray } from 'lodash';

import { GreaterThanOrEqual, IsIntPositive, TransformBoolean, Trim } from '@base/validators';
import { TransformInt } from '@base/validators/validator.transformer';

import { UserIdExistValidator } from '@modules/users/validators/user-id-exist.validator';

export class IdDto {
  @IsNotEmpty()
  @TransformInt()
  @IsPositive()
  @IsInt()
  id: number;
}

export class IdsDto {
  @IsNotEmpty()
  @IsPositive({ each: true })
  @IsInt({ each: true })
  @IsArray()
  ids: number[];
}

export class IdsQueryDto {
  @ApiProperty({ name: 'ids[]' })
  @IsNotEmpty()
  @Transform(({ value }) => isArray(value) && value.map(Number))
  @IsIntPositive({ each: true })
  @IsArray()
  ids: number[];
}

export class UserIdDto {
  @IsNotEmpty()
  @IsPositive()
  @IsInt()
  userId: string;
}

export class UserExistIdDto {
  @IsNotEmpty()
  @Validate(UserIdExistValidator)
  @IsPositive()
  @IsInt()
  userId: string;
}

export class DateTimeRangeDto {
  @ApiProperty({ example: '2023-01-01T00:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  @Length(10)
  fromDate: string;

  @ApiProperty({ example: '2023-12-31T23:59:59Z' })
  @IsNotEmpty()
  @GreaterThanOrEqual('fromDate')
  @IsDateString()
  @Length(10)
  toDate: string;
}

export class DateTimeRangeFilterDto {
  @ApiProperty({ example: '2023-01-01T00:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  @Length(10)
  fromDate_gte: string;

  @ApiProperty({ example: '2023-12-31T23:59:59Z' })
  @IsNotEmpty()
  @GreaterThanOrEqual('fromDate_gte')
  @IsDateString()
  @Length(10)
  toDate_lte: string;
}

export class DateRangeDto {
  @ApiProperty({ example: '2023-01-01' })
  @IsNotEmpty()
  @IsDateString()
  @Length(10, 10)
  fromDate: string;

  @ApiProperty({ example: '2023-12-31' })
  @IsNotEmpty()
  @GreaterThanOrEqual('fromDate')
  @IsDateString()
  @Length(10, 10)
  toDate: string;
}

export class DateRangeFilterDto {
  @ApiProperty({ example: '2023-01-01' })
  @IsNotEmpty()
  @IsDateString()
  @Length(10, 10)
  fromDate_gte: string;

  @ApiProperty({ example: '2023-12-31' })
  @IsNotEmpty()
  @GreaterThanOrEqual('fromDate_gte')
  @IsDateString()
  @Length(10, 10)
  toDate_lte: string;
}

export class FileBodyDto {
  @ApiProperty({ type: 'string', format: 'binary', required: true })
  @IsOptional()
  file: string;
}

export class FilesBodyDto {
  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' }, required: true })
  @IsOptional()
  files: string[];
}

export class PhotoBodyDto {
  @ApiProperty({ type: 'string', format: 'binary', required: true })
  @IsOptional()
  photoFile: string;
}

export class ColorBodyDto {
  @ApiProperty({ example: '#ffffff' })
  @IsOptional()
  @IsString()
  @Trim()
  @IsHexColor()
  bgColor?: string;
}

export class ForceActionDto {
  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @TransformBoolean()
  @IsBoolean()
  isForce?: boolean;
}

export class CommonDto extends IntersectionType(
  IdDto,
  IdsDto,
  UserIdDto,
  UserExistIdDto,
  DateTimeRangeDto,
  DateRangeDto,
  FileBodyDto,
  PhotoBodyDto,
) {}

export class CommonOptionalDto extends PartialType(CommonDto) {}
