import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { Trim } from '@base/validators';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class BookmarkDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  title: string;

  @IsNumber()
  position: number;

  @IsOptional()
  content: string;

  @IsNotEmpty()
  chapterId: number;
}

export class CreateBookmarkDto extends BookmarkDto {}

export class UpdateBookmarkDto extends PartialOmitType(BookmarkDto, ['createdById']) {}

export class FilterBookmarkDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListBookmarkQueryDto extends factorySpecificationQueryDto<FilterBookmarkDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterBookmarkDto,
}) {}

export const EXTRA_MODELS = [FilterBookmarkDto, ListBookmarkQueryDto];
