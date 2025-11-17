import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { Trim } from '@base/validators';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class BooksDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  title: string;

  @IsOptional()
  albumId: number;

  @IsOptional()
  duration: number;

  @IsOptional()
  contentUrl: string;

  @IsOptional()
  position: number;

  @IsOptional()
  @IsArray()
  artistIds: number[];
}

export class CreateBookDto extends BooksDto {}

export class UpdateBookDto extends PartialOmitType(BooksDto, ['createdById']) {}

export class FilterBookDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;

  @IsOptional()
  albumId?: string;
}

export class ListBookQueryDto extends factorySpecificationQueryDto<FilterBookDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterBookDto,
}) {}

export const EXTRA_MODELS = [FilterBookDto, ListBookQueryDto];
