import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { Trim } from '@base/validators';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class GenresDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  title: string;

  artistId: number;

  releaseDate: Date;

  coverUrl: string;

  genreId: number;
}

export class CreateGenreDto extends GenresDto {}

export class UpdateGenreDto extends PartialOmitType(GenresDto, ['createdById']) {}

export class FilterGenreDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListGenreQueryDto extends factorySpecificationQueryDto<FilterGenreDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterGenreDto,
}) {}

export const EXTRA_MODELS = [FilterGenreDto, ListGenreQueryDto];
