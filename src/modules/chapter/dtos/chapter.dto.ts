import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { Trim } from '@base/validators';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class ChapterDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  title: string;

  @IsNumber()
  position: number;

  @IsOptional()
  content: string;

  @IsNumber()
  bookId: number;
}

export class CreateChapterDto extends ChapterDto {}

export class UpdateChapterDto extends PartialOmitType(ChapterDto, ['createdById']) {}

export class FilterChapterDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListChapterQueryDto extends factorySpecificationQueryDto<FilterChapterDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterChapterDto,
}) {}

export const EXTRA_MODELS = [FilterChapterDto, ListChapterQueryDto];
