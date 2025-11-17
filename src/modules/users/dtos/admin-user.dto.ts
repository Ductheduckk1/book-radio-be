import { ApiProperty, ApiPropertyOptional, IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

import { enumProperty } from '@base/swagger';
import { TransformInt } from '@base/validators';
import { FilterCreatedAtHideDto, factoryQuerySpecificationDto } from '@base/api/dtos';

import { UserStatus } from '@modules/users/enums/user.enum';

const SEARCH_VALID = ['email', 'fullName', 'username'];

const SORT_VALID = ['id', 'email', 'fullName', 'username', 'createdAt', 'updatedAt'];

export class UserIdDto {
  @ApiProperty()
  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  userId?: number;
}

class FilterAdminUserDto extends IntersectionType(FilterCreatedAtHideDto) {
  @ApiPropertyOptional(enumProperty({ enum: UserStatus }))
  @IsOptional()
  @TransformInt()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

export class ListAdminUserQueryDto extends factoryQuerySpecificationDto({
  searchFields: SEARCH_VALID,
  sortFields: SORT_VALID,
  filterCls: FilterAdminUserDto,
  filterExample: { status: UserStatus.ACTIVE },
}) {}
export const EXTRA_MODELS = [ListAdminUserQueryDto, FilterAdminUserDto];
