import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class ReadingProgressDto extends CreateUserIdHideDto {
  @IsNumber()
  bookId: number;

  @IsNumber()
  chapterId: number;
}

export class CreateReadingProgressDto extends ReadingProgressDto {}

export class UpdateReadingProgressDto extends PartialOmitType(ReadingProgressDto, ['createdById']) {}

export class FilterReadingProgressDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListBookQueryDto extends factorySpecificationQueryDto<FilterReadingProgressDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterReadingProgressDto,
}) {}

export const EXTRA_MODELS = [FilterReadingProgressDto, ListBookQueryDto];

export class FrequentlyReadBookDto {
  id: number;
  title: string;
  coverUrl: string;
  duration: number;
  readCount: number;
  lastReadAt: Date;
  artist: {
    id: number;
    name: string;
  };
}

export class RecentlyReadBookDto {
  id: number;
  title: string;
  coverUrl: string;
  lastReadAt: Date;
}
