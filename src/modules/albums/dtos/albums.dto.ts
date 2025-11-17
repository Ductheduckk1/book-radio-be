import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { Trim } from '@base/validators';
import { PartialOmitType } from '@base/swagger';

import { Language } from '@shared/enums/common.enum';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class AlbumsDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  title: string;

  artistId: number;

  releaseDate: Date;

  coverUrl: string;

  genreId: number;
}

export class CreateAlbumDto extends AlbumsDto {}

export class UpdateAlbumDto extends PartialOmitType(AlbumsDto, ['createdById']) {}

export class FilterAlbumDto {
  @IsEnum(Language)
  @IsOptional()
  @ApiProperty({ enum: Language, required: false })
  language?: Language;
}

export class ListAlbumQueryDto extends factorySpecificationQueryDto<FilterAlbumDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterAlbumDto,
}) {}

export const EXTRA_MODELS = [FilterAlbumDto, ListAlbumQueryDto];
