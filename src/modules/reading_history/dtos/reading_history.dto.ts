import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class ReadingHistoryDto extends CreateUserIdHideDto {
  @IsNumber()
  bookId: number;

  @ApiHideProperty()
  @IsOptional()
  position?: number;
}

export class CreateReadingHistoryDto extends ReadingHistoryDto {}

export class UpdateReadingHistoryDto extends PartialOmitType(ReadingHistoryDto, ['createdById']) {}

export class FilterReadingHistoryDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListBookQueryDto extends factorySpecificationQueryDto<FilterReadingHistoryDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterReadingHistoryDto,
}) {}

export const EXTRA_MODELS = [FilterReadingHistoryDto, ListBookQueryDto];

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
