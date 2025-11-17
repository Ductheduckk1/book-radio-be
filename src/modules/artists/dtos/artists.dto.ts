import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { CreateUserIdHideDto, factorySpecificationQueryDto } from '@base/api/dtos';
import { PartialOmitType } from '@base/swagger';
import { Trim } from '@base/validators';

const SEARCH_VALID = ['name', 'description'];
const SORT_VALID = ['id', 'name', 'createdAt', 'updatedAt'];

class ArtistsDto extends CreateUserIdHideDto {
  @IsString()
  @IsNotEmpty()
  @Trim()
  name: string;

  @IsOptional()
  bio?: string;

  @IsOptional()
  avatarUrl?: string;
}

export class CreateArtistDto extends ArtistsDto {}

export class UpdateArtistDto extends PartialOmitType(ArtistsDto, ['createdById']) {}

export class FilterArtistDto {
  @IsOptional()
  userId?: number;

  @IsOptional()
  @IsBoolean()
  isFollowed?: boolean;
}

export class ListArtistQueryDto extends factorySpecificationQueryDto<FilterArtistDto>({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterArtistDto,
}) {}

export const EXTRA_MODELS = [FilterArtistDto, ListArtistQueryDto];
